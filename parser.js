// @todo: напишите здесь код парсера

function parsePage() {
    const cleanText = (str) =>
        str ? str.trim() : '';

    const extractNumber = (text) => {
        const parsed = (text || '').replace(/[^0-9]/g, '')
        return parsed ? parseInt(parsed, 10) : 0;
    }
    
    const getCurrencyCode = (text) => {
        const safeText = (text || '');
        if(safeText.includes('₽')) return 'RUB';
        if(safeText.includes('$')) return 'USD';
        if(safeText.includes('€')) return 'EUR';
        else return 'RUB';
    }
    
    const opengraphData = {};
    document.querySelectorAll('meta[property^="og:"]').forEach(tag => {
        const key = tag.getAttribute('property').replace('og:', '');
        const value = cleanText(tag.getAttribute('content'));
        opengraphData[key] = value;
    })


    const meta = {
        language: document.querySelector('html').getAttribute('lang') || 'en',
        title: cleanText(document.querySelector('title')?.textContent.split(' - ')[0]),
        description: cleanText(document.querySelector('meta[name="description"]')?.getAttribute('content')),
        keywords: (document.querySelector('meta[name="keywords"]')?.getAttribute('content') || '').split(',').map(cleanText),
        opengraph: opengraphData
    };

    const fullPriceText = document.querySelector('.price')?.textContent || '';
    const oldPriceText = document.querySelector('.price span')?.textContent || '';
    const currentPriceText = fullPriceText.replace(oldPriceText, '');
    const priceNum = extractNumber(currentPriceText);
    const oldPriceNum = extractNumber(oldPriceText);
    const discountNum = oldPriceNum > 0 ? oldPriceNum - priceNum : 0;
    const discountPersentStr = oldPriceNum > 0 ? ((oldPriceNum - priceNum) / oldPriceNum * 100).toFixed(2) + '%' : '0%';
    const tagsList = document.querySelectorAll('.tags span');
    const tagArr = [];
    tagsList.forEach(item => {
        tagArr.push(cleanText(item.textContent))
    });
    
    const properObj = {};
    const listLi = document.querySelectorAll('.properties li');
    console.log(listLi)
    listLi.forEach(item => {
        let key = cleanText(item.querySelectorAll('span')[0]?.textContent);
        console.log(key)
        let value = cleanText(item.querySelectorAll('span')[1]?.textContent);
        properObj[key] = value; 
    }); 

    const product = {
        id: document.querySelector('.product')?.getAttribute('data-id') || '',
        name: cleanText(document.querySelector('h1.title')?.textContent) || '',
        isLiked: document.querySelector('button.like')?.classList.contains('active') || false,
        price: priceNum,
        oldPrice: oldPriceNum,
        currency: getCurrencyCode(currentPriceText),
        discount: discountNum,
        discountPercent: discountPersentStr,
        tags: tagArr,
        properties: properObj
    }
    
    
    
    return {
        meta: meta,
        product: product,
        suggested: [],
        reviews: []
    };
}

window.parsePage = parsePage;