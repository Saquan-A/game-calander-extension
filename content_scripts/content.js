chrome.runtime.sendMessage({ action: 'doSomething' }, (response) => {
    console.log(response.result);
});