(() => {
    'use strict';
    const callback = 'https://mimundotea.github.io/app/google-callback.html';
    const endpoint = 'https://qvsnuhtvgaxbqvncrgzw.supabase.co/functions/v1/mimundotea';
    const bridgeKey = 'mimundo-google-bridge-v1';
    const webPaths = ['/app/app.html', '/app/aplicacion/', '/app/aplicacion/index.html'];
    const validState = value => /^[a-f0-9]{64}$/.test(value || '');
    const status = document.getElementById('status');
    const back = document.getElementById('back');
    const query = new URLSearchParams(location.search);
    const fragment = new URLSearchParams(location.hash.slice(1));

    function load(storage, key) {
        try { return JSON.parse(window[storage].getItem(key)); } catch (_) { return null; }
    }

    const saved = load('sessionStorage', bridgeKey);
    const state = query.get('state');
    const flow = (saved?.state === state ? saved : load('localStorage', bridgeKey));
    let lang = flow?.state === state && flow?.lang === 'en' || /^en\b/i.test(navigator.language) ? 'en' : 'es';
    const say = (es, en) => lang === 'en' ? en : es;
    function show(es, en) {
        document.documentElement.lang = lang;
        status.textContent = say(es, en);
        document.getElementById('free').textContent = say('100% gratuita · Aporte voluntario', '100% free · Voluntary contributions');
    }

    if (location.pathname !== '/app/google-callback.html') {
        show('Página no encontrada.', 'Page not found.');
        back.textContent = say('Ir a Mi Mundo TEA', 'Go to Mi Mundo TEA');
        back.hidden = false;
        return;
    }

    const launch = fragment.get('launch');
    if (!location.search && ['native', 'popup'].includes(launch)) {
        try {
            const url = new URL(fragment.get('authorization'));
            const id = url.searchParams.get('state');
            if (url.origin !== 'https://accounts.google.com' || url.username || url.password ||
                url.pathname !== '/o/oauth2/v2/auth' || url.searchParams.get('redirect_uri') !== callback ||
                !validState(id)) throw Error('Invalid request');
            lang = url.searchParams.get('hl') === 'en' ? 'en' : 'es';
            const marker = JSON.stringify({ mode: launch, state: id, until: Date.now() + 600000, lang });
            try { sessionStorage.setItem(bridgeKey, marker); } catch (_) {
                if (launch !== 'native') throw Error('Storage unavailable');
                localStorage.setItem(bridgeKey, marker);
            }
            show('Abriendo Google…', 'Opening Google…');
            location.replace(url.href);
        } catch (_) {
            show('No se pudo abrir Google. Vuelve a Mi Mundo TEA para reintentar.', 'Could not open Google. Return to Mi Mundo TEA to try again.');
        }
        return;
    }

    const code = query.get('code');
    const cancel = query.has('error');
    if (!validState(state) || (!cancel && (!code || code.length > 4096))) {
        show('Solicitud inválida. Vuelve a Mi Mundo TEA.', 'Invalid request. Return to Mi Mundo TEA.');
        return;
    }

    const matched = flow?.state === state && flow.until > Date.now() && flow.until <= Date.now() + 600000;
    if (matched) lang = flow.lang === 'en' ? 'en' : 'es';
    show('Verificando tu acceso con Google…', 'Verifying your Google sign-in…');
    try { history.replaceState(null, '', location.pathname); } catch (_) {}

    function returnToApp(result) {
        if (matched && flow.mode === 'web' && webPaths.includes(flow.path)) {
            try { sessionStorage.setItem(bridgeKey, JSON.stringify({ ...flow, returned: true, result })); } catch (_) {}
            const destination = new URL(flow.path, callback);
            destination.searchParams.set('r', '70.32-google-english-loader');
            location.replace(destination.href);
            return;
        }
        if (matched && flow.mode === 'native') {
            try {
                sessionStorage.removeItem(bridgeKey);
                if (load('localStorage', bridgeKey)?.state === state) localStorage.removeItem(bridgeKey);
            } catch (_) {}
            const target = 'cl.mimundotea.app://google-return?state=' + state;
            back.href = 'intent://google-return?state=' + state + '#Intent;scheme=cl.mimundotea.app;package=cl.mimundotea.app;end';
            back.textContent = say('Abrir Mi Mundo TEA', 'Open Mi Mundo TEA');
            back.hidden = false;
            // Auth Tab captures the custom URI. Older browsers offer an explicit return link.
            try { location.href = target; } catch (_) {}
            return;
        }
        if (matched && flow.mode === 'popup') {
            try { sessionStorage.removeItem(bridgeKey); } catch (_) {}
            window.close();
        }
    }

    async function verify() {
        const request = new AbortController();
        const timer = setTimeout(() => request.abort(), 23000);
        let result = 'unresolved';
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
                body: JSON.stringify({ action: 'googleCallback', state, code, cancel }),
                cache: 'no-store',
                credentials: 'omit',
                redirect: 'error',
                signal: request.signal
            });
            const data = await response.json();
            if (response.ok && data.ok) result = cancel ? 'cancelled' : 'verified';
        } catch (_) {
            // The account service can still have processed the request. The app checks its status.
        } finally {
            clearTimeout(timer);
            if (result === 'verified') {
                show('Google verificó tu cuenta. Regresando a Mi Mundo TEA…', 'Google verified your account. Returning to Mi Mundo TEA…');
            } else if (result === 'cancelled') {
                show('Acceso cancelado. Regresando a Mi Mundo TEA…', 'Sign-in canceled. Returning to Mi Mundo TEA…');
            } else {
                show('Vuelve a Mi Mundo TEA para comprobar el acceso.', 'Return to Mi Mundo TEA to check your sign-in.');
            }
            if (!matched) {
                show('Vuelve a la aplicación o pestaña donde comenzaste para continuar.', 'Return to the app or tab where you started to continue.');
            }
            returnToApp(result);
        }
    }
    void verify();
})();
