export const getDeviceInfo = () => {
    const userAgent = navigator.userAgent;

    const randomId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    let deviceId = localStorage.getItem('device_id');
    if (!deviceId) {
        deviceId = randomId();
        localStorage.setItem('device_id', deviceId);
    }

    const getBrowser = () => {
        let temp;
        let match = userAgent.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) || [];

        if (/trident/i.test(match[1])) {
            temp = /\brv[ :]+(\d+)/g.exec(userAgent) || [];
            return { name: 'IE', version: temp[1] || '' };
        }

        if (match[1] === 'Chrome') {
            temp = userAgent.match(/\b(OPR|Edge)\/(\d+)/);
            if (temp != null) return { name: temp[1].replace('OPR', 'Opera'), version: temp[2] };
        }

        match = match[2] ? [match[1], match[2]] : [navigator.appName, navigator.appVersion, '-?'];
        if ((temp = userAgent.match(/version\/(\d+)/i)) != null) match.splice(1, 1, temp[1]);
        return { name: match[0], version: match[1] };
    };

    const getOS = () => {
        let os = "Unknown OS";
        if (userAgent.indexOf("Win") !== -1) os = "Windows";
        if (userAgent.indexOf("Mac") !== -1) os = "MacOS";
        if (userAgent.indexOf("X11") !== -1) os = "UNIX";
        if (userAgent.indexOf("Linux") !== -1) os = "Linux";
        if (userAgent.indexOf("Android") !== -1) os = "Android";
        if (userAgent.indexOf("like Mac") !== -1) os = "iOS";
        return os;
    }

    const browser = getBrowser();

    return {
        deviceId,
        deviceType: /Mobi|Android/i.test(userAgent) ? 'mobile' : 'web',
        deviceName: getOS(),
        osName: getOS(),
        osVersion: '',
        browserName: browser.name,
        browserVersion: browser.version,
        screenResolution: `${window.screen.width}x${window.screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language
    };
};
