import gdscript from './highlight/gdscript.js'

const app = {
    languageDropdownCreated: false,
    cachedUiStrings: null,
    readerVersionKey: 'stride-docs-version',
    iconLinks: [
        {
            icon: 'github',
            href: 'https://github.com/stride3d/stride',
            title: 'GitHub'
        },
        {
            icon: 'discord',
            href: 'https://discord.gg/f6aerfE',
            title: 'Discord'
        },
        {
            icon: 'twitter',
            href: 'https://twitter.com/stridedotnet',
            title: 'Twitter'
        }
    ],
    waitForNavbarAndAddLanguageNavigation: function () {
        // Select the target node to observe for changes
        const targetNode = document.getElementById("navbar");

        // If the target node is not found, display an error and exit
        if (!targetNode) {
            console.log('Navbar element not found');
            return;
        }

        // Callback function to execute when the desired element is injected
        const callback = async (mutationsList, observer) => {
            for (const mutation of mutationsList) {
                if (mutation.type === 'childList') {
                    const navElement = document.querySelector('.navbar-nav');
                    if (navElement) {

                        // Call your function to add the language navigation
                        try {
                            await this.addLanguageNavigation();
                            console.log('Language navigation added successfully');
                        } catch (err) {
                            console.log('Failed to add language navigation:', err);
                        }

                        // Disconnect the observer once the element is found
                        observer.disconnect();

                        return;
                    }
                }
            }
        };

        // Create an observer instance with the callback function
        const observer = new MutationObserver(callback);

        // Options for the observer (which mutations to observe)
        const config = { childList: true, subtree: true };

        // Start observing the target node for configured mutations
        observer.observe(targetNode, config);
    },
    // A language can define its own entry point (Href), relative to the version
    // root (i.e. "zh/index.html" -> /4.4/zh/index.html). Languages without one
    // keep the current page and only swap the language code in its URL.
    getLanguageHref: function (language, pattern) {

        if (language.Href) {
            const currentURL = new URL(window.location.href);
            // The language segment is the first one matching the language codes
            // (/4.4/en/... -> /en/); whatever precedes it is the version root.
            const languageMatch = currentURL.pathname.match(pattern);
            const versionRoot = languageMatch ? currentURL.pathname.substring(0, languageMatch.index) : '';
            return new URL(language.Href, `${currentURL.origin}${versionRoot}/`).href;
        }

        const lang = '/' + language.Code + '/';
        return window.location.href.replace(pattern, lang);
    },
    // Language names are UI strings too: show each language in the language of the page the reader is on.
    getCurrentLanguageCode: function (pattern) {
        const match = window.location.pathname.match(pattern);
        return match ? match[0].replace(/\//g, '').toLowerCase() : 'en';
    },
    getLanguageName: function (language, currentLanguageCode) {
        return language.LocalizedNames?.[currentLanguageCode] || language.Name;
    },
    createLanguageLink: function (language, href, displayName) {

        const languageLink = document.createElement('a');
        languageLink.classList.add('dropdown-item');
        languageLink.href = href;
        languageLink.textContent = displayName || language.Name;
        languageLink.role = 'button';
        languageLink.setAttribute('data-language', language.Code);
        return languageLink;

    },
    createLanguageItem: function (language, pattern, href, displayName) {

        const languageItem = document.createElement('li');
        const languageLink = this.createLanguageLink(language, href, displayName);
        languageItem.appendChild(languageLink);

        languageLink.addEventListener('click', (event) => {
            event.preventDefault();
            if (href) {
                // The language has its own entry point (i.e. a placeholder translation)
                window.location.href = href;
                return;
            }
            const lang = "/" + event.target.getAttribute('data-language') + "/";
            window.location.href = window.location.href.replace(pattern, lang);
        });

        return languageItem;
    },
    createLanguageDropdown: function (languages, pattern, uiStrings) {

        const languageDropdown = document.createElement('li');
        languageDropdown.classList.add('nav-item', 'dropdown');

        const languageDropdownLabel = uiStrings.languageSelectLabel || 'Select language';
        const languageDropdownLink = document.createElement('a');
        languageDropdownLink.classList.add('nav-link', 'dropdown-toggle');
        languageDropdownLink.href = '#';
        languageDropdownLink.role = 'button';
        languageDropdownLink.setAttribute('data-bs-toggle', 'dropdown');
        languageDropdownLink.setAttribute('aria-expanded', 'false');
        languageDropdownLink.setAttribute('aria-label', languageDropdownLabel);
        languageDropdownLink.title = languageDropdownLabel;
        languageDropdownLink.textContent = '🌐';

        const dropdownMenu = document.createElement('ul');
        dropdownMenu.classList.add('dropdown-menu');
        const currentLanguageCode = this.getCurrentLanguageCode(pattern);

        languages.forEach(language => {
            const href = this.getLanguageHref(language, pattern);
            const displayName = this.getLanguageName(language, currentLanguageCode);
            const languageItem = this.createLanguageItem(language, pattern, href, displayName);
            dropdownMenu.appendChild(languageItem);
        });

        languageDropdown.appendChild(languageDropdownLink);
        languageDropdown.appendChild(dropdownMenu);

        return languageDropdown;
    },
    addLanguageNavigation: async function () {

        if (this.languageDropdownCreated) return;

        const navElement = document.querySelector('.navbar-nav');

        if (!navElement) {
            console.log('Navbar not found');
            return;
        }

        // Build the dynamic URL for languages.json
        const currentURL = new URL(window.location.href);
        const urlSegments = currentURL.pathname.split('/');
        const baseURL = `${currentURL.origin}/${urlSegments[1]}/${urlSegments[2]}/languages.json`;

        // Fetching the JSON from the URL
        let languages;

        try {
            const response = await fetch(baseURL);

            if (!response.ok) {
                console.error('Failed to fetch languages.json');

                return;
            }

            languages = await response.json();

        } catch (error) {

            console.error(`Error fetching languages: ${error}`);

            return;
        }

        const enabledLanguages = languages.filter(language => language.Enabled);

        if (enabledLanguages.length === 1) return;

        const languageCodes = enabledLanguages.map(language => language.Code).join('|');
        const pattern = new RegExp(`\\/(?:${languageCodes})\\/`, 'i');
        const uiStrings = await this.loadUiStrings();

        const languageDropdown = this.createLanguageDropdown(enabledLanguages, pattern, uiStrings);
        navElement.appendChild(languageDropdown);
        this.languageDropdownCreated = true;
    },
    addVersionNavigation: async function () {

        const version = document.getElementById("toc");
        if (!version) return {};

        const uiStrings = await this.loadUiStrings();
        const selectElement = document.createElement('select');
        selectElement.id = 'stride-current-version';
        selectElement.className = 'form-select mb-2 form-select-sm';
        selectElement.setAttribute('aria-label', uiStrings.versionSelectLabel || 'Select documentation version');

        const latestOption = document.createElement('option');
        latestOption.selected = true;
        latestOption.textContent = uiStrings.versionLatest || 'Latest';
        selectElement.appendChild(latestOption);

        version.insertBefore(selectElement, version.firstChild);
        return uiStrings;
    },
    // A few strings aren't in DocFX's token table (the one of the built-in templates), i.e. the "(latest)"
    // of the version selector: each language provides its own in <lang>/ui.json, next to its languages.json.
    loadUiStrings: async function () {

        if (this.cachedUiStrings) return this.cachedUiStrings;

        const currentURL = new URL(window.location.href);
        const urlSegments = currentURL.pathname.split('/');
        const baseURL = `${currentURL.origin}/${urlSegments[1]}/${urlSegments[2]}/ui.json`;

        try {
            const response = await fetch(baseURL);
            if (!response.ok) return (this.cachedUiStrings = {});
            return (this.cachedUiStrings = await response.json());
        } catch (error) {
            console.log('Error loading ui.json:', error);
            return (this.cachedUiStrings = {});
        }
    },
    loadVersions: async function (uiStrings) {

        uiStrings ??= await this.loadUiStrings();

        fetch('/versions.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Error loading versions.json: ' + response.statusText);
                }
                return response.json();
            })
            .then(data => {
                const selectElement = document.getElementById("stride-current-version");
                selectElement.innerHTML = '';

                if (uiStrings.versionSelectLabel) {
                    selectElement.setAttribute('aria-label', uiStrings.versionSelectLabel);
                }

                data.docs.forEach(doc => {
                    const option = document.createElement('option');
                    option.value = doc.url;
                    option.textContent = doc.url === data.latest ? `${doc.name} ${uiStrings.versionLatest || '(latest)'}` : doc.name;
                    selectElement.appendChild(option);
                });

                const urlSplits = window.location.pathname.split('/');
                let urlVersion = urlSplits[1];
                if (urlVersion === 'latest') {
                    urlVersion = data.latest;
                }

                selectElement.value = urlVersion;
                selectElement.dispatchEvent(new Event('change'));
                this.redirectToCurrentDocVersion();
            }).catch(error => {
                console.log('Error loading or processing versions.json:', error);
            });
    },
    redirectToCurrentDocVersion: function () {

        const selectElement = document.getElementById('stride-current-version');

        selectElement.addEventListener('change', () => {
            const hostVersion = window.location.host;
            const pathVersion = window.location.pathname;
            const targetVersion = selectElement.value;

            // Generate page URL in other version
            let newAddress = '//' + hostVersion + '/' + targetVersion + '/' + pathVersion.substring(pathVersion.indexOf('/', 1) + 1);

            // Check if address exists
            fetch(newAddress, { method: 'HEAD' })
                .then(response => {
                    if (!response.ok) {
                        // It didn't work, let's just go to the top page of the section (i.e. manual, api, release notes, etc.)
                        newAddress = '//' + hostVersion + '/' + targetVersion + '/' + pathVersion.split('/')[2];
                        if (pathVersion.split('/').length >= 4) {
                            newAddress += '/' + pathVersion.split('/')[3];
                        }
                    }
                })
                .catch(error => {
                    console.log('Error checking URL:', error);
                })
                .finally(() => {
                    // Go to page
                    window.location.href = newAddress;
                });
        });
    },
    // Unversioned pages (/en/..., see versions.json) are shared by all versions: their links to the versioned documentation
    // (/latest/... in the navbar, /en/manual/... in search results) go to the version the reader comes from, given as ?v=
    // by the redirects of web.config and remembered while browsing these pages. Without it, they go to latest.
    keepReaderVersion: async function () {
        const url = new URL(window.location.href);
        const requestedVersion = url.searchParams.get('v');
        if (requestedVersion !== null) {
            // The address of an unversioned page has no version, i.e. when shared
            url.searchParams.delete('v');
            history.replaceState(history.state, '', url);
        }
        let version = requestedVersion;
        try {
            version ??= sessionStorage.getItem(this.readerVersionKey);
        } catch {
            // Storage can be unavailable (i.e. some private modes)
        }
        if (!version) return;

        let versions;
        try {
            versions = await (await fetch('/versions.json')).json();
        } catch (error) {
            console.log('Error loading versions.json:', error);
            return;
        }
        // Only a hosted version: latest, or an old link to a version that isn't (i.e. /2.0/ReleaseNotes/), go to latest
        const isHosted = (versions.docs || []).some(doc => doc.url === version);
        if (requestedVersion !== null) {
            try {
                if (isHosted) {
                    sessionStorage.setItem(this.readerVersionKey, version);
                } else {
                    sessionStorage.removeItem(this.readerVersionKey);
                }
            } catch {
                // Storage can be unavailable (i.e. some private modes)
            }
        }
        if (!isHosted) return;
        const unversioned = versions.unversioned || [];

        const versionedHref = href => {
            const url = new URL(href, window.location.href);
            const match = url.origin === window.location.origin && url.pathname.match(/^\/(latest\/)?([a-z]{2})\/(.*)$/);
            if (!match) return null;
            const section = match[3].split('/')[0];
            if (!match[1] && (!section || unversioned.includes(section))) return null;
            return `/${version}/${match[2]}/${match[3]}${url.search}${url.hash}`;
        };
        const updateLink = event => {
            const link = event.target.closest && event.target.closest('a[href]');
            const href = link && versionedHref(link.href);
            if (href) link.href = href;
        };
        document.addEventListener('click', updateLink, true);
        document.addEventListener('auxclick', updateLink, true);
    },
    start: function () {

        // i.e. /en/contributors/index.html, as opposed to /4.4/en/manual/index.html
        const isUnversioned = /^[a-z]{2}$/.test(window.location.pathname.split('/')[1]);
        if (isUnversioned) {
            // These pages have no version, and only exist in English
            this.keepReaderVersion();
            return;
        }

        this.waitForNavbarAndAddLanguageNavigation();

        // Pages without a table of contents have nowhere to put the version selector,
        // and throwing here would stop docfx from rendering the rest of the page (i.e. the navbar)
        if (document.getElementById("toc")) {
            this.addVersionNavigation().then(uiStrings => this.loadVersions(uiStrings));
        }
    },
    configureHljs: function (hljs) {
        hljs.registerLanguage('gdscript', gdscript);
    }
};

app.start = app.start.bind(app);

export default app;
