// БАЗА ДАННЫХ
let users = JSON.parse(localStorage.getItem('users') || '[]');
let sessions = JSON.parse(localStorage.getItem('sessions') || '[]');
let contacts = JSON.parse(localStorage.getItem('contacts') || '[]');

if(users.length === 0) {
    for(let i = 1; i <= 5; i++) {
        users.push({
            id: i,
            phone: `790000000${i}`,
            username: `black${i}`,
            password: `123${i}`,
            avatarBg: '#2a2a2a'
        });
    }
    localStorage.setItem('users', JSON.stringify(users));
}

let current = null;

function save() {
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('sessions', JSON.stringify(sessions));
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

// НАВИГАЦИЯ
function go(screen, root) {
    const session = sessions.find(s => s.active);
    
    if(screen === 'version') {
        root.innerHTML = `
            <div class="version-screen">
                <div class="title-glow">BLACKAPP</div>
                <div class="version-row">
                    <button class="btn-dark" data-v="phone">📱 ТЕЛЕФОН</button>
                    <button class="btn-dark" data-v="pc">💻 ПК</button>
                </div>
            </div>
        `;
        document.querySelectorAll('[data-v]').forEach(btn => {
            btn.onclick = (e) => {
                localStorage.setItem('version', e.target.dataset.v);
                showAnim(root);
            };
        });
        return;
    }
    
    if(screen === 'auth') {
        root.innerHTML = `
            <div class="auth-wrapper">
                <div class="auth-card">
                    <div class="tab-bar">
                        <div class="tab-btn active" data-t="login">ВХОД</div>
                        <div class="tab-btn" data-t="reg">РЕГИСТРАЦИЯ</div>
                    </div>
                    <div id="loginBox" class="form-group">
                        <input type="text" id="loginUser" placeholder="Логин">
                        <input type="password" id="loginPass" placeholder="Пароль">
                        <button id="loginAct">ВОЙТИ</button>
                    </div>
                    <div id="regBox" class="form-group hide">
                        <input type="tel" id="regPhone" placeholder="Телефон">
                        <input type="text" id="regUser" placeholder="Логин">
                        <input type="password" id="regPass" placeholder="Пароль">
                        <button id="regAct">СОЗДАТЬ</button>
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('loginAct').onclick = () => {
            const u = document.getElementById('loginUser').value;
            const p = document.getElementById('loginPass').value;
            const found = users.find(x => x.username === u && x.password === p);
            if(found) {
                sessions = sessions.map(s => ({...s, active: false}));
                sessions.push({userId: found.id, active: true});
                save();
                go('chats', root);
            } else alert('Неверно');
        };
        
        document.getElementById('regAct').onclick = () => {
            const phone = document.getElementById('regPhone').value;
            const user = document.getElementById('regUser').value;
            const pass = document.getElementById('regPass').value;
            if(users.some(x => x.username === user)) {
                alert('Логин занят');
                return;
            }
            const newId = users.length + 1;
            users.push({id: newId, phone, username: user, password: pass, avatarBg: '#2a2a2a'});
            sessions = sessions.map(s => ({...s, active: false}));
            sessions.push({userId: newId, active: true});
            save();
            go('chats', root);
        };
        
        document.querySelectorAll('[data-t]').forEach(tab => {
            tab.onclick = () => {
                document.querySelectorAll('[data-t]').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const isLogin = tab.dataset.t === 'login';
                document.getElementById('loginBox').classList.toggle('hide', !isLogin);
                document.getElementById('regBox').classList.toggle('hide', isLogin);
            };
        });
        return;
    }
    
    if(screen === 'chats') {
        if(!session) { go('auth', root); return; }
        current = users.find(u => u.id === session.userId);
        const myContacts = contacts.filter(c => c.userId === current.id);
        
        let listHtml = '';
        if(myContacts.length === 0) {
            listHtml = `
                <div class="empty-chat">
                    <h2>💀 НЕТ ЧАТОВ</h2>
                    <button class="btn-search" id="searchUserBtn">🔍 НАЙТИ</button>
                </div>
            `;
        } else {
            myContacts.forEach(c => {
                const contact = users.find(u => u.id === c.contactId);
                listHtml += `<div class="contact-item" onclick="alert('Чат с ${contact.username}')">✧ ${contact.username}</div>`;
            });
        }
        
        root.innerHTML = `
            <div class="chats-screen">
                <div class="chats-top">
                    <h1>BLACKAPP</h1>
                    <div class="icons-group">
                        <button id="toProfile">👤</button>
                        <button id="toSettings">⚙️</button>
                    </div>
                </div>
                <div id="contactsArea">${listHtml}</div>
            </div>
        `;
        
        document.getElementById('toProfile').onclick = () => go('profile', root);
        document.getElementById('toSettings').onclick = () => go('settings', root);
        
        const searchBtn = document.getElementById('searchUserBtn');
        if(searchBtn) {
            searchBtn.onclick = () => {
                const name = prompt('Введите username:');
                if(name) {
                    const found = users.find(u => u.username === name && u.id !== current.id);
                    if(found) {
                        if(confirm(`Найден: ${found.username}. Добавить?`)) {
                            if(!contacts.some(c => c.userId === current.id && c.contactId === found.id)) {
                                contacts.push({userId: current.id, contactId: found.id});
                                save();
                                go('chats', root);
                            }
                        }
                    } else alert('Не найден');
                }
            };
        }
        return;
    }
    
    if(screen === 'profile') {
        if(!session) { go('auth', root); return; }
        current = users.find(u => u.id === session.userId);
        root.innerHTML = `
            <div class="profile-panel">
                <div class="avatar-circle" style="background:${current.avatarBg}"></div>
                <div class="profile-row">
                    <label>USERNAME</label>
                    <input type="text" id="editName" value="${current.username}">
                </div>
                <div class="profile-row">
                    <label>ЦВЕТ АВАТАРА</label>
                    <input type="color" id="editColor" value="${current.avatarBg}">
                </div>
                <button class="btn-dark" id="saveProfileBtn" style="width:100%">СОХРАНИТЬ</button>
                <div class="btn-back" id="backChats">← НАЗАД</div>
            </div>
        `;
        document.getElementById('saveProfileBtn').onclick = () => {
            const newName = document.getElementById('editName').value;
            if(newName !== current.username && users.some(u => u.username === newName)) {
                alert('Логин занят');
                return;
            }
            current.username = newName;
            current.avatarBg = document.getElementById('editColor').value;
            save();
            go('chats', root);
        };
        document.getElementById('backChats').onclick = () => go('chats', root);
        return;
    }
    
    if(screen === 'settings') {
        root.innerHTML = `
            <div class="settings-panel">
                <h2 style="margin-bottom:25px">НАСТРОЙКИ</h2>
                <div class="opt-item">
                    <label>ОБОИ (URL)</label>
                    <input type="text" id="wallUrl" placeholder="https://...">
                </div>
                <div class="opt-item">
                    <label>ЗАКРУГЛЕНИЕ (px)</label>
                    <input type="range" id="roundRange" min="0" max="60" value="20">
                </div>
                <div class="version-tag">BLACKAPP v0.1</div>
                <div class="btn-back" id="backFromSet">← НАЗАД</div>
            </div>
        `;
        document.getElementById('backFromSet').onclick = () => go('chats', root);
        return;
    }
}

function showAnim(root) {
    root.innerHTML = `
        <div class="anim-screen">
            <div class="anim-box">
                <div class="anim-rectangle" id="rectAnim"></div>
                <div class="anim-label" id="labelAnim">BLACKAPP</div>
            </div>
        </div>
    `;
    setTimeout(() => {
        const r = document.getElementById('rectAnim');
        if(r) r.style.width = '100%';
    }, 30);
    setTimeout(() => {
        const l = document.getElementById('labelAnim');
        if(l) l.style.opacity = '1';
    }, 1400);
    setTimeout(() => {
        go('auth', root);
    }, 2600);
}

// СТАРТ
const rootDiv = document.getElementById('root');
const versionExists = localStorage.getItem('version');
const activeSesh = sessions.find(s => s.active);

if(versionExists && activeSesh) {
    go('chats', rootDiv);
} else if(versionExists) {
    go('auth', rootDiv);
} else {
    go('version', rootDiv);
}