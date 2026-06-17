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
        let value = cleanText(tag.getAttribute('content'));
        if (key === 'title' && value.includes('—')) {
            value = cleanText(value.split('—')[0]);
        };
        opengraphData[key] = value;
    })


    const meta = {
        language: document.querySelector('html').getAttribute('lang') || 'en',
        title: cleanText(document.querySelector('title')?.textContent.split('—')[0]),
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
    const tagsData = {
        category: [],
        label: [],
        discount: []
    }
    tagsList.forEach(item => {
        const text = cleanText(item.textContent);
        if(item.classList.contains('green')) {
            tagsData.category.push(text);
        } else if (item.classList.contains('blue')) {
            tagsData.label.push(text);
        } else if (item.classList.contains('red')) {
            tagsData.discount.push(text);
        }
    });

    const imgArr = [];
    const imgList = document.querySelectorAll('.product nav img');
    imgList.forEach(item => {
        const preview = item?.getAttribute('src');
        const full = item.dataset?.src;
        const alt = item?.getAttribute('alt');
        imgArr.push({
            preview: preview,
            full: full,
            alt: alt
        })
    });

    const rowDescription = document.querySelector('.description')?.innerHTML || '';
    const cleanDescription = rowDescription.replace(/<([^>]+?)\s+[^>]*>/g, '<$1>').trim();

    
    const properObj = {};
    const listLi = document.querySelectorAll('.properties li');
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
        tags: tagsData,
        images: imgArr,
        properties: properObj,
        description: cleanDescription
    }
    
    const suggestedArr = [];
    
    const suggestedItem = document.querySelectorAll('.suggested .items article');
    suggestedItem.forEach(item => {
        const name = cleanText(item.querySelector('h3')?.textContent);
        const description = cleanText(item.querySelector('p')?.textContent);
        const image = item.querySelector('img')?.getAttribute('src');
        const price = (item.querySelector('b')?.textContent).replace(/[^0-9]/g, '');
        const currency = getCurrencyCode(item.querySelector('b')?.textContent);
        suggestedArr.push({
            name: name,
            description: description,
            image: image,
            price: price,
            currency: currency
        });
    });

    const reviewArr = [];
    const reviewList = document.querySelectorAll('.reviews article');
    reviewList.forEach(item => {
        const rating = item.querySelectorAll('.rating .filled').length;

        const title = cleanText(item.querySelector('h3.title')?.textContent);
        const description = cleanText(item.querySelector('p')?.textContent);

        const author = {
            avatar: item.querySelector('.author img')?.getAttribute('src'),
            name: cleanText(item.querySelector('.author span')?.textContent)
        };

        const date = cleanText(item.querySelector('.author i')?.textContent).replace(/\//g, '.')
        reviewArr.push({
            rating,
            title,
            description,
            author,
            date
        });
    });

    
    return {
        meta: meta,
        product: product,
        suggested: suggestedArr,
        reviews: reviewArr
    };
}

window.parsePage = parsePage;