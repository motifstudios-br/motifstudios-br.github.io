(() => {
  'use strict'
  const base = 'https://vgmtdtkchxctaszxxlzf.supabase.co/auth/v1/'
  const apikey = 'sb_publishable_gBM5h1jeWM6sCaT_FNwAyQ_TrvwaJA2'
  const redirect = 'https://motifstudios-br.github.io/conta.html'
  const $ = id => document.getElementById(id)
  const notice = message => { $('notice').textContent = message }
  const pending = 'motif.pkce.v1'
  const params = new URLSearchParams(location.search)
  const code = params.get('code')
  const refused = params.has('error') || !!location.hash
  history.replaceState(null, '', location.pathname)
  if (window.top !== window.self || location.origin + location.pathname !== redirect) {
    notice('Abra a Conta Motif no site oficial para entrar.')
    return
  }

  for (const name of ['localStorage','sessionStorage']) {
    try {
      const entry = JSON.parse(window[name].getItem(pending))
      if (entry && !(entry.expires > Date.now())) window[name].removeItem(pending)
    } catch { /* o navegador pode bloquear armazenamento */ }
  }
  let token, timer, busy = false, generation = 0
  function reset() {
    generation++
    clearTimeout(timer)
    token = null
    $('account').hidden = true
    $('identity').textContent = ''
    $('mail').reset()
    $('login').hidden = false
  }

  async function auth(path, body, access) {
    const headers = { apikey, 'Content-Type':'application/json' }
    if (access) headers.Authorization = 'Bearer ' + access
    const r = await fetch(base + path, {
      method: body ? 'POST' : 'GET', body: body && JSON.stringify(body), headers,
      cache:'no-store', redirect:'error', credentials:'omit', signal:AbortSignal.timeout(20000)
    })
    if (!r.ok) throw Object.assign(Error(), {status:r.status})
    return r.status === 204 || path.startsWith('otp?') ? null : r.json()
  }

  async function run(action) {
    if (busy) return
    busy = true
    const controls = document.querySelectorAll('button,input')
    controls.forEach(c => c.disabled = true)
    notice('Aguarde…')
    try { await action() }
    catch (e) {
      if (e.status === 429) notice('Muitas solicitações. Aguarde antes de tentar de novo.')
      else if (e.status) notice('Não foi possível entrar. Confira se a conta já existe e tente novamente.')
      else notice('Confira a conexão e permita o armazenamento do navegador para continuar.')
    } finally {
      busy = false
      controls.forEach(c => c.disabled = false)
    }
  }

  const encode = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  async function prepare(storage) {
    const verifier = encode(crypto.getRandomValues(new Uint8Array(32)))
    const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))
    storage.setItem(pending, JSON.stringify({verifier, expires: Date.now()+900000}))
    return {code_challenge:encode(new Uint8Array(digest)),code_challenge_method:'s256'}
  }
  $('google').onclick = () => run(async () => {
    const challenge = await prepare(sessionStorage)
    const query = new URLSearchParams({provider:'google',redirect_to:redirect,...challenge})
    location.assign(base + 'authorize?' + query)
  })
  $('mail').onsubmit = e => {
    e.preventDefault()
    return run(async () => {
      const challenge = await prepare(localStorage)
      await auth('otp?redirect_to=' + encodeURIComponent(redirect), {
        email:$('email').value.trim(),create_user:false,...challenge
      })
      $('mail').reset()
      notice('Confira seu e-mail e abra o link mais recente neste navegador. Se nada chegar, consulte o spam ou use o Google se ele já estiver vinculado.')
    })
  }

  async function finish() {
    const stamp = generation
    let session
    // O Google volta na mesma aba. O link de e-mail pode abrir outra.
    for (const storage of [sessionStorage,localStorage]) {
      const item = storage.getItem(pending)
      if (!item) continue
      const proof = JSON.parse(item)
      if (!(proof?.expires > Date.now()) || !/^[a-zA-Z0-9_-]{43}$/.test(proof.verifier)) { storage.removeItem(pending); continue }
      try {
        session = await auth('token?grant_type=pkce',{auth_code:code,code_verifier:proof.verifier})
        storage.removeItem(pending)
        break
      } catch (error) {
        if (error.status !== 400) throw error
      }
    }
    if (!session?.access_token || !(session.expires_in > 0)) {
      notice('O link expirou ou foi aberto em outro navegador. Inicie o acesso novamente.')
      return
    }
    const user = await auth('user',undefined,session.access_token)
    if (generation !== stamp || !user?.id || user.id !== session.user?.id || !user.email) throw Error()
    token = session.access_token
    $('identity').textContent = user.email
    $('login').hidden = true
    $('account').hidden = false
    notice('Você entrou. Sair do site mantém sua conta conectada no aplicativo.')
    timer = setTimeout(() => { reset(); notice('Sessão encerrada. Entre novamente.') },session.expires_in*1000)
  }

  $('logout').onclick = () => run(async () => {
    const access = token
    reset()
    try {
      await auth('logout?scope=local',{},access)
      notice('Você saiu do site.')
    } catch { notice('Sessão removida desta página. O servidor não confirmou a saída.') }
  })
  window.addEventListener('pagehide',reset)
  window.addEventListener('pageshow',e => { if(e.persisted) notice('Entre para continuar.') })
  reset()
  if (code && !refused) run(finish)
  else notice(refused ? 'Acesso cancelado ou link inválido. Tente novamente.' : '')
})()
