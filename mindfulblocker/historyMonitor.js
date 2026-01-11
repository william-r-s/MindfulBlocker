// Content script to monitor History API navigation (pushState/replaceState)
// This catches client-side navigation in SPAs like Reddit that don't trigger webRequest

(function() {
    'use strict';

    // Store the original history methods
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    // Function to notify background script of URL change
    function notifyUrlChange(url) {
        browser.runtime.sendMessage({
            type: 'historyNavigation',
            url: url
        }).catch(err => {
            // Extension context may be invalidated, ignore
            console.debug('MindfulBlocker: Could not send history navigation message', err);
        });
    }

    // Override pushState
    history.pushState = function(state, title, url) {
        const result = originalPushState.apply(this, arguments);

        if (url) {
            // Resolve relative URLs to absolute
            const absoluteUrl = new URL(url, window.location.href).href;
            notifyUrlChange(absoluteUrl);
        }

        return result;
    };

    // Override replaceState
    history.replaceState = function(state, title, url) {
        const result = originalReplaceState.apply(this, arguments);

        if (url) {
            // Resolve relative URLs to absolute
            const absoluteUrl = new URL(url, window.location.href).href;
            notifyUrlChange(absoluteUrl);
        }

        return result;
    };

    // Listen for popstate events (back/forward navigation)
    window.addEventListener('popstate', function() {
        notifyUrlChange(window.location.href);
    });

    console.debug('MindfulBlocker: History API monitor active');
})();
