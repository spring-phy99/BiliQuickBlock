(() => {
  'use strict';

  const blockLabels = new Set(['加入黑名单', '加入黑名單', 'Add to blocklist']);
  const commentRows = 'bili-comment-renderer, bili-comment-reply-renderer';
  let dismiss;

  function suppressAvatarCard(event) {
    if (event.target.matches?.('a#user-avatar[data-user-profile-id]')) {
      event.stopPropagation();
    }
  }

  // mouseenter 不穿过 Shadow DOM。鼠标进入时逐层监听，避免扫描评论列表。
  function enterComponent(event) {
    const root = event.target.shadowRoot;
    if (!root) return;
    if (event.target.matches(commentRows)) {
      root.addEventListener('mouseenter', suppressAvatarCard, true);
    } else {
      root.addEventListener('pointerover', enterComponent, true);
    }
  }
  window.addEventListener('pointerover', enterComponent, true);

  // 主评论和楼中楼各有独立的 Shadow Root。只在头像所属的那一条评论内查找。
  function getTarget(avatar) {
    if (!avatar?.isConnected) return;
    const root = avatar.getRootNode();
    if (!root.host?.matches(commentRows)) return;
    if (root.querySelector('a#user-avatar') !== avatar) return;

    const uid = avatar.dataset.userProfileId;
    const author = root.querySelector('bili-comment-user-info')?.shadowRoot
      ?.querySelector('#user-name');
    if (!/^[1-9]\d*$/.test(uid) || author?.dataset.userProfileId !== uid ||
        avatar.hostname !== 'space.bilibili.com' ||
        avatar.pathname.split('/').filter(Boolean).pop() !== uid) return;

    // B 站的原菜单已渲染，仅被 CSS 隐藏。没有唯一的拉黑项时保留系统右键菜单。
    const menu = root.querySelector('#footer bili-comment-action-buttons-renderer')?.shadowRoot
      ?.querySelector('#more bili-comment-menu')?.shadowRoot;
    if (!menu) return;
    const items = [...menu.querySelectorAll('#options > li')]
      .filter(item => blockLabels.has(item.textContent.trim()));
    if (items.length !== 1) return;
    const name = author.querySelector('a')?.textContent.trim() || 'UID ' + uid;
    return { root, uid, name, item: items[0] };
  }

  function blockUser(item) {
    // 只处理此次菜单点击同步创建的拉黑框，不监听页面上的其他弹窗。
    const dialogs = () => [...document.body.children].filter(el => el.localName === 'bili-modal');
    const existing = new Set(dialogs());
    item.click();
    const added = dialogs().filter(el => !existing.has(el));
    if (added.length !== 1) return;
    const modal = added[0];
    const dialog = modal.shadowRoot?.querySelector('#dialog');
    if (!dialog) return;

    const title = dialog.querySelector('#title')?.textContent.trim();
    const message = dialog.querySelector('#message')?.textContent.trim();
    const confirm = dialog.querySelector('#action > button#confirm:enabled');
    const cancel = dialog.querySelector('#action > button#cancel')?.textContent.trim();
    const matches = [
      ['拉黑用户', '加入黑名单后', '确定', '取消'],
      ['拉黑使用者', '加入黑名單後', '確定', '取消'],
      ['Block user', 'After adding to blocklist', 'Confirm', 'Cancel']
    ].some(([label, start, yes, no]) => title === label && message?.startsWith(start) &&
      confirm?.textContent.trim() === yes && cancel === no);
    if (!matches) return;

    // 绘制前隐藏，提交、结果提示和销毁弹窗均由 B 站完成。
    modal.style.setProperty('display', 'none', 'important');
    confirm.click();
  }

  function showMenu(avatar, target, x, y) {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = `
      :host { all: initial; }
      button {
        position: fixed; inset: auto; margin: 0; padding: 9px 16px 9px 41px;
        border: 1px solid #e3e5e7; border-radius: 9px; background: #fff;
        box-shadow: 0 3px 14px #0002; color: #18191c; cursor: pointer;
        font: 500 14px/20px "Microsoft YaHei UI", sans-serif; text-align: left;
        box-sizing: border-box; min-width: min(148px, 95vw); max-width: min(240px, 95vw);
      }
      button::before, button::after {
        content: ""; position: absolute; top: 50%; left: 22px; color: #e83f61;
        transform: translate(-50%, -50%) rotate(45deg);
      }
      button::before { width: 13px; height: 13px; border: 1.7px solid; border-radius: 50%; }
      button::after { width: 15px; height: 1.7px; background: currentColor; }
      button:hover { background: #fff4f6; }
      button:focus-visible { outline: 2px solid #008ac5; outline-offset: 1px; }
      span { display: block; font: 400 12px/18px "Microsoft YaHei UI", sans-serif;
        color: #61666d; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    `;
    const button = document.createElement('button');
    button.type = 'button';
    button.popover = 'auto';
    button.textContent = '加入黑名单';
    const name = document.createElement('span');
    name.textContent = target.name;
    button.append(name);
    shadow.append(style, button);
    document.body.append(host);

    const events = new AbortController();
    function close() {
      events.abort();
      host.remove();
      if (dismiss === close) dismiss = undefined;
    }
    dismiss = close;
    const options = { signal: events.signal };
    window.addEventListener('blur', close, options);
    window.addEventListener('resize', close, options);
    window.addEventListener('scroll', close, { ...options, capture: true });
    button.addEventListener('toggle', e => {
      if (e.newState === 'closed') close();
    });
    button.addEventListener('click', e => {
      if (!e.isTrusted) return;
      e.stopPropagation();
      close();
      // 列表翻页或复用节点后，禁止把旧菜单的点击交给另一个作者。
      const current = getTarget(avatar);
      if (current?.root === target.root && current.uid === target.uid &&
          current.item === target.item) blockUser(current.item);
    });

    button.showPopover();
    const { width, height } = button.getBoundingClientRect();
    button.style.left = Math.max(6, Math.min(x + 3, innerWidth - width - 8)) + 'px';
    button.style.top = Math.max(6, y + height + 8 < innerHeight ? y + 3 : y - height - 3) + 'px';
    button.focus({ preventScroll: true });
  }

  window.addEventListener('contextmenu', event => {
    if (!event.isTrusted) return;
    dismiss?.();
    if (event.shiftKey || event.defaultPrevented || !HTMLElement.prototype.showPopover) return;
    const avatar = event.composedPath().find(node =>
      node instanceof HTMLAnchorElement && node.id === 'user-avatar');
    const target = getTarget(avatar);
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    showMenu(avatar, target, event.clientX, event.clientY);
  }, true);
})();
