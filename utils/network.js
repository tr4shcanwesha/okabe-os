// ------------------------------------
// K - WORKSTATION
// ------------------------------------

const K_CONNECTION_KEY = 'okabe.k-workstation.connected';
const EVIDENCE_UNLOCK_STATE_KEY = 'okabe.evidence.unlocked';
const K_WORKSTATION_PASSWORD = 'OKABE';

function ensureKWorkstationPopupStyles(){
  if(document.getElementById('k-workstation-popup-styles')) return;

  const style = document.createElement('style');
  style.id = 'k-workstation-popup-styles';
  style.textContent = `
    .k-workstation-popup-overlay {
      position: fixed;
      inset: 0;
      z-index: 100002;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
      background: rgba(0, 0, 0, .72);
    }
    .k-workstation-popup {
      width: min(1240px, calc(100vw - 24px));
      height: min(820px, calc(100vh - 24px));
      min-height: 320px;
      display: flex;
      flex-direction: column;
      background: #c0c0c0;
      border: 1px solid #fff;
      box-shadow: inset -1px -1px #000, inset 1px 1px #dfdfdf;
      padding: 3px;
    }
    .k-workstation-popup-titlebar {
      height: 24px;
      flex: 0 0 24px;
      display: flex;
      align-items: center;
      background: #000080;
      color: #fff;
      font: bold 12px Tahoma, sans-serif;
      padding-left: 5px;
    }
    .k-workstation-popup-title {
      flex: 1;
    }
    .k-workstation-popup-close {
      width: 18px;
      height: 18px;
      margin-right: 3px;
      border: 2px solid;
      border-color: #fff #404040 #404040 #fff;
      background: #c0c0c0;
      color: #000;
      font: bold 13px/12px Tahoma, sans-serif;
      padding: 0;
      cursor: pointer;
    }
    .k-workstation-popup-body {
      flex: 1;
      min-height: 0;
      overflow: hidden;
      background: #3a6e6d;
    }
    .k-workstation-popup-body iframe {
      width: 100%;
      height: 100%;
      display: block;
      border: 0;
    }
  `;
  document.head.appendChild(style);
}

function openKWorkstationPopup(){
  ensureKWorkstationPopupStyles();

  const existing = document.getElementById('k-workstation-popup-overlay');
  if(existing){
    existing.querySelector('.k-workstation-popup-close').focus();
    return;
  }

  const overlay = document.createElement('div');
  overlay.id = 'k-workstation-popup-overlay';
  overlay.className = 'k-workstation-popup-overlay';
  overlay.innerHTML = `
    <section class="k-workstation-popup" role="dialog" aria-modal="true" aria-label="K-WORKSTATION">
      <div class="k-workstation-popup-titlebar">
        <div class="k-workstation-popup-title">K-WORKSTATION</div>
        <button class="k-workstation-popup-close" type="button" aria-label="Close">×</button>
      </div>
      <div class="k-workstation-popup-body">
        <iframe src="k-workstation.html" title="K-WORKSTATION Temporal Research Interface"></iframe>
      </div>
    </section>
  `;
  document.body.appendChild(overlay);

  const close = ()=>overlay.remove();
  const closeButton = overlay.querySelector('.k-workstation-popup-close');
  closeButton.onclick = close;
  overlay.onkeydown = (event)=>{
    if(event.key === 'Escape'){
      event.preventDefault();
      close();
    }
  };
  closeButton.focus();
}

function connectKWorkstation(){
  if(localStorage.getItem(EVIDENCE_UNLOCK_STATE_KEY) !== 'true'){
    showMessageBox('K-WORKSTATION','Connection refused. It has been refused for a long time.','computer');
    return;
  }

  if(localStorage.getItem(K_CONNECTION_KEY) === 'true'){
    showKWorkstationConnectedPopup();
    return;
  }

  requestKWorkstationPassword();
}

function showKWorkstationConnectedPopup(){
  showMessageBox('K-WORKSTATION','K workstation connected','computer', ()=>{
    setTimeout(()=>{
      showMessageBox('OKABE-OS 95','Welcome back, Dr. Okabe.\n\n(1) new message in Inbox.','computer');
    }, 2000);
  });
}

function requestKWorkstationPassword(){
  const overlay = document.createElement('div');
  overlay.className = 'msgbox-overlay';

  const box = document.createElement('div');
  box.className = 'msgbox';
  box.style.left = '50%';
  box.style.top = '38%';
  box.style.transform = 'translate(-50%,-50%)';
  box.innerHTML = `
    <div class="titlebar">
      <div class="ttext">K-WORKSTATION Password</div>
      <div class="tbtn mb-close">×</div>
    </div>

    <form class="msgbox-body">
      <img src="${ICON_URLS['computer']}" width="32" height="32" alt="">
      <div class="txt">
        <div>Enter the password to connect:</div>
        <div class="password-field">
          <input class="k-password" type="password" maxlength="10" autocomplete="off" autofocus>
          <button class="password-toggle" type="button" aria-label="Show password" title="Show password">&#128065;</button>
        </div>
      </div>
    </form>

    <div class="k-password-error"></div>

    <div class="msgbox-buttons">
      <button class="btn95 mb-ok" type="submit">Connect</button>
      <button class="btn95 mb-cancel" type="button">Cancel</button>
    </div>
  `;

  overlay.appendChild(box);
  document.body.appendChild(overlay);

  const close = ()=>overlay.remove();
  const form = box.querySelector('form');
  const password = box.querySelector('.k-password');
  const error = box.querySelector('.k-password-error');
  const passwordToggle = box.querySelector('.password-toggle');

  box.querySelector('.mb-close').onclick = close;
  box.querySelector('.mb-cancel').onclick = close;
  box.querySelector('.mb-ok').onclick = ()=>form.requestSubmit();
  passwordToggle.onclick = ()=>{
    const showing = password.type === 'text';
    password.type = showing ? 'password' : 'text';
    passwordToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    passwordToggle.title = showing ? 'Show password' : 'Hide password';
  };
  form.onsubmit = (event)=>{
    event.preventDefault();

    if(password.value !== K_WORKSTATION_PASSWORD){
      error.textContent = 'Incorrect password.';
      password.select();
      return;
    }

    localStorage.setItem(K_CONNECTION_KEY, 'true');
    close();
    addKWorkstationUnlockedMessage();
    showKWorkstationConnectedPopup();
  };

  password.focus();
}