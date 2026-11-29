// 设置面板样式：设计令牌 + 组件样式，作为 import 的副作用注入（启动即注入，不等面板打开）。
// 所有选择器都带 bfb 前缀或限定在自有根节点内，避免与 B 站页面样式互相污染。
import { BRAND_ICON } from './icons';

GM_addStyle(`
  :root{
    --bfb-brand:#fb7299;
    --bfb-brand-strong:#b8335a;
    --bfb-brand-hover:#ff8fb0;
    --bfb-brand-soft:#fff0f5;
    --bfb-on-brand:#1f2329;
    --bfb-on-danger:#ffffff;
    --bfb-on-warning:#ffffff;
    --bfb-bg:#f5f6fa;
    --bfb-surface:#ffffff;
    --bfb-surface-2:#eef0f5;
    --bfb-border:#dfe2ea;
    --bfb-text:#1f2329;
    --bfb-muted:#5c6370;
    --bfb-success:#1b7a3d;
    --bfb-success-soft:#f1faf3;
    --bfb-warning:#a85b00;
    --bfb-warning-soft:#fff7ea;
    --bfb-danger:#c62828;
    --bfb-danger-soft:#fff2f2;
    --bfb-radius:14px;
    --bfb-radius-sm:9px;
    --bfb-shadow:0 24px 70px rgba(15,18,25,.24);
    --bfb-font:system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif;
    --bfb-brand-icon:url("${BRAND_ICON}");
  }
  @media (prefers-color-scheme: dark){
    :root{
      --bfb-brand:#fb7299;
      --bfb-brand-strong:#ff8fb0;
      --bfb-brand-hover:#ff9fbb;
      --bfb-brand-soft:#3a2630;
      --bfb-on-brand:#15161a;
      --bfb-on-danger:#15161a;
      --bfb-on-warning:#15161a;
      --bfb-bg:#15161a;
      --bfb-surface:#1e2026;
      --bfb-surface-2:#282b33;
      --bfb-border:#363a45;
      --bfb-text:#eceef3;
      --bfb-muted:#aab1bd;
      --bfb-success:#6fd18c;
      --bfb-success-soft:#1d2c22;
      --bfb-warning:#f0b35a;
      --bfb-warning-soft:#332817;
      --bfb-danger:#ff8a8a;
      --bfb-danger-soft:#351f22;
      --bfb-shadow:0 24px 70px rgba(0,0,0,.55);
    }
  }
  #bfb-panel,#bfb-panel *,.bfb-modal-back,.bfb-modal-back *,#bfb-toasts,#bfb-toasts *{box-sizing:border-box}

  /* —— 页面内标记（审查模式 / 网格修正） —— */
  .bfb-gutter-fix > *{margin-right:0 !important}
  .bfb-review{outline:2px solid var(--bfb-brand) !important;outline-offset:-2px;border-radius:8px;position:relative !important}
  .bfb-tag{position:absolute;top:6px;left:6px;z-index:9;display:flex;align-items:center;gap:6px;background:var(--bfb-brand);color:var(--bfb-on-brand);border-radius:8px;padding:3px 6px;font-size:11px;font-family:var(--bfb-font);box-shadow:0 2px 6px rgba(0,0,0,.25)}
  .bfb-tag .rs{white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis}
  .bfb-tag button{border:none;border-radius:6px;background:var(--bfb-surface);color:var(--bfb-success);font-size:11px;padding:2px 6px;cursor:pointer;white-space:nowrap}

  /* —— 角标 —— */
  #bfb-badge{position:fixed;right:18px;bottom:18px;z-index:99999;display:inline-flex;align-items:center;gap:8px;background:var(--bfb-brand);color:var(--bfb-on-brand);border:0;border-radius:999px;padding:8px 14px;font:600 13px/1.2 var(--bfb-font);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.2);user-select:none}
  #bfb-badge::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.9}
  #bfb-badge.compact{padding:6px 10px;font-size:12px}
  #bfb-badge.compact::before{display:none}
  #bfb-badge.off{background:#5c6370;color:#fff}
  #bfb-badge.warn{background:var(--bfb-warning);color:var(--bfb-on-warning)}
  #bfb-badge:hover{filter:brightness(1.04)}

  /* —— 轻提示 —— */
  #bfb-toasts{position:fixed;right:18px;bottom:74px;z-index:100001;display:flex;flex-direction:column;gap:8px;max-width:min(360px,90vw)}
  .bfb-toast{background:var(--bfb-surface);color:var(--bfb-text);border:1px solid var(--bfb-border);border-left:4px solid var(--bfb-brand);border-radius:12px;padding:11px 13px;font-size:13px;line-height:1.5;box-shadow:0 6px 24px rgba(0,0,0,.18);font-family:var(--bfb-font);display:flex;align-items:center;gap:10px;cursor:pointer}
  .bfb-toast .bfb-toast-msg{flex:1;min-width:0}
  .bfb-toast-act{flex:0 0 auto;border:none;border-radius:7px;background:var(--bfb-brand);color:var(--bfb-on-brand);font-size:12px;font-weight:600;padding:5px 12px;cursor:pointer}
  .bfb-toast-act:hover{background:var(--bfb-brand-hover)}
  .bfb-toast.success{border-left-color:var(--bfb-success)}
  .bfb-toast.warn{border-left-color:var(--bfb-warning)}
  .bfb-toast.error{border-left-color:var(--bfb-danger)}

  /* —— 确认 / 输入弹窗 —— */
  .bfb-modal-back{position:fixed;inset:0;z-index:100020;background:rgba(15,18,25,.48);display:flex;align-items:center;justify-content:center;font-family:var(--bfb-font);padding:20px}
  .bfb-modal{background:var(--bfb-surface);color:var(--bfb-text);border:1px solid var(--bfb-border);border-radius:16px;max-width:440px;width:min(92vw,440px);box-shadow:var(--bfb-shadow);overflow:hidden;animation:bfb-modal-in .14s ease-out}
  @keyframes bfb-modal-in{from{transform:scale(.96);opacity:.4}to{transform:scale(1);opacity:1}}
  .bfb-modal-title{padding:14px 18px;font-size:15px;font-weight:650;background:var(--bfb-surface-2);border-bottom:1px solid var(--bfb-border)}
  .bfb-modal.danger .bfb-modal-title{color:var(--bfb-danger)}
  .bfb-modal-msg{padding:16px 18px;font-size:13px;line-height:1.65;color:var(--bfb-text);white-space:pre-line;max-height:54vh;overflow:auto}
  .bfb-modal-btns{display:flex;gap:8px;justify-content:flex-end;padding:0 18px 16px}
  .bfb-modal-btn{border:1px solid transparent;border-radius:8px;padding:8px 18px;font-size:13px;cursor:pointer;background:var(--bfb-brand);color:var(--bfb-on-brand);font-family:inherit}
  .bfb-modal-btn:hover{background:var(--bfb-brand-hover)}
  .bfb-modal-btn.ghost{background:var(--bfb-surface);color:var(--bfb-text);border-color:var(--bfb-border)}
  .bfb-modal-btn.ghost:hover{background:var(--bfb-surface-2)}
  .bfb-modal-btn.danger{background:var(--bfb-danger);color:var(--bfb-on-danger)}
  .bfb-modal-btn:focus-visible{outline:2px solid var(--bfb-text);outline-offset:2px}
  .bfb-modal-input{display:block;width:calc(100% - 36px);margin:0 18px 14px;padding:8px 10px;border:1px solid var(--bfb-border);border-radius:8px;font-size:13px;box-sizing:border-box;background:var(--bfb-surface);color:var(--bfb-text);font-family:inherit}
  .bfb-modal-input:focus{outline:none;border-color:var(--bfb-brand);box-shadow:0 0 0 2px rgba(251,114,153,.2)}

  /* —— 居中设置浮窗 —— */
  #bfb-panel-backdrop{position:fixed;inset:0;z-index:100009;background:rgba(15,18,25,.46);opacity:0;pointer-events:none;transition:opacity .18s ease}
  #bfb-panel-backdrop.open{opacity:1;pointer-events:auto}
  #bfb-panel{position:fixed;inset:0;margin:auto;width:min(1040px,94vw);height:min(780px,90vh);z-index:100010;display:flex;background:var(--bfb-surface);color:var(--bfb-text);border:1px solid var(--bfb-border);border-radius:18px;box-shadow:var(--bfb-shadow);font-family:var(--bfb-font);overflow:hidden;opacity:0;pointer-events:none;transform:translateY(10px) scale(.985);transition:opacity .18s ease,transform .18s ease}
  #bfb-panel.open{opacity:1;pointer-events:auto;transform:none}
  #bfb-panel:focus{outline:none}
  #bfb-panel .bfb-shell{display:grid;grid-template-columns:222px minmax(0,1fr);width:100%;height:100%}
  #bfb-panel .bfb-sidebar{display:flex;flex-direction:column;gap:14px;padding:18px 14px;background:var(--bfb-surface-2);border-right:1px solid var(--bfb-border);min-height:0}
  #bfb-panel .bfb-brand{display:flex;align-items:center;gap:10px;padding:2px 6px 12px;border-bottom:1px solid var(--bfb-border)}
  #bfb-panel .bfb-mark{width:34px;height:34px;flex:0 0 auto;border-radius:10px;display:grid;place-items:center;background:transparent;color:var(--bfb-text)}
  #bfb-panel .bfb-mark::before{content:"";width:26px;height:26px;background:currentColor;-webkit-mask:var(--bfb-brand-icon) center/contain no-repeat;mask:var(--bfb-brand-icon) center/contain no-repeat}
  #bfb-panel .bfb-brand-text{display:flex;flex-direction:column;min-width:0;line-height:1.35}
  #bfb-panel .bfb-brand-text strong{font-size:14px;font-weight:650;color:var(--bfb-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #bfb-panel .bfb-brand-text span{font-size:11px;color:var(--bfb-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #bfb-panel .bfb-nav{display:flex;flex-direction:column;gap:4px;overflow:auto;min-height:0}
  #bfb-panel .bfb-nav-item{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;border:0;background:transparent;color:var(--bfb-muted);padding:9px 10px;border-radius:9px;font:inherit;font-size:13px;text-align:left;cursor:pointer}
  #bfb-panel .bfb-nav-item:hover{background:var(--bfb-surface);color:var(--bfb-text)}
  #bfb-panel .bfb-nav-item.active{background:var(--bfb-brand);color:var(--bfb-on-brand)}
  #bfb-panel .bfb-nav-item .nav-count{font-size:11px;opacity:.85}
  #bfb-panel .bfb-nav-item.has-hit:not(.active){color:var(--bfb-brand-strong)}
  #bfb-panel .bfb-sidebar-foot{margin-top:auto;padding:12px 6px 0;border-top:1px solid var(--bfb-border);display:flex;flex-direction:column;gap:6px;font-size:11px;color:var(--bfb-muted)}
  #bfb-panel .bfb-sidebar-foot a{display:inline-flex;align-items:center;gap:6px;color:var(--bfb-text);text-decoration:none}
  #bfb-panel .bfb-sidebar-foot a:hover{color:var(--bfb-brand-strong)}
  #bfb-panel .bfb-main{display:flex;flex-direction:column;min-width:0;min-height:0}
  #bfb-panel .bfb-topbar{display:flex;align-items:center;gap:14px;padding:15px 20px;border-bottom:1px solid var(--bfb-border);background:var(--bfb-surface)}
  #bfb-panel .bfb-heading{flex:1;min-width:0}
  #bfb-panel .bfb-heading h2{margin:0;font-size:16px;font-weight:650;line-height:1.3;color:var(--bfb-text)}
  #bfb-panel .bfb-heading p{margin:3px 0 0;font-size:12px;color:var(--bfb-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #bfb-panel .bfb-search{display:flex;align-items:center;gap:6px;width:280px;max-width:42%;padding:7px 10px;border:1px solid var(--bfb-border);border-radius:9px;background:var(--bfb-bg);color:var(--bfb-muted);margin:0;font-weight:400}
  #bfb-panel .bfb-search:focus-within{border-color:var(--bfb-brand);box-shadow:0 0 0 2px rgba(251,114,153,.18)}
  #bfb-panel .bfb-search svg{flex:0 0 auto}
  #bfb-panel .bfb-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--bfb-text);font:inherit;font-size:13px;padding:0}
  #bfb-panel .bfb-search input::placeholder{color:var(--bfb-muted)}
  #bfb-panel .bfb-search-clear{border:0;background:transparent;color:var(--bfb-muted);cursor:pointer;font-size:15px;line-height:1;padding:0 2px}
  #bfb-panel .bfb-search-clear:hover{color:var(--bfb-text)}
  #bfb-panel .fst{font-size:11px;color:var(--bfb-muted);white-space:nowrap}
  #bfb-panel .bfb-close{width:32px;height:32px;flex:0 0 auto;border:0;border-radius:8px;background:transparent;color:var(--bfb-muted);cursor:pointer;display:grid;place-items:center;padding:0}
  #bfb-panel .bfb-close:hover{background:var(--bfb-surface-2);color:var(--bfb-text)}
  #bfb-panel .bfb-content{flex:1;overflow:auto;padding:18px 20px 28px;background:var(--bfb-bg);overscroll-behavior:contain}
  #bfb-panel .bfb-group{display:none}
  #bfb-panel .bfb-group.active{display:block}
  #bfb-panel .bfb-content.searching .bfb-group.active{margin-bottom:22px}
  #bfb-panel .bfb-content.searching .bfb-group.active .grp-head{display:block}
  #bfb-panel .grp-head{display:none;margin:0 0 10px}
  #bfb-panel .grp-head h3{margin:0;font-size:14px;font-weight:650;color:var(--bfb-text)}
  #bfb-panel .grp-head p{margin:2px 0 0;font-size:12px;color:var(--bfb-muted);line-height:1.5}

  /* —— 分区与表单 —— */
  #bfb-panel .sec{background:var(--bfb-surface);border:1px solid var(--bfb-border);border-radius:var(--bfb-radius);padding:16px;margin-bottom:12px}
  #bfb-panel .sec:last-child{margin-bottom:0}
  #bfb-panel .sec.allow{background:var(--bfb-success-soft)}
  #bfb-panel .sec.api{border-color:var(--bfb-brand)}
  #bfb-panel label{display:block;margin:0 0 8px;font-size:13px;font-weight:600;color:var(--bfb-text)}
  #bfb-panel .hint{margin-top:7px;font-size:12px;line-height:1.65;color:var(--bfb-muted)}
  #bfb-panel .hint b{color:var(--bfb-text)}
  #bfb-panel .hint.warn-text{color:var(--bfb-danger)}
  #bfb-panel .hint.ok-text{color:var(--bfb-success)}
  #bfb-panel .danger-text{color:var(--bfb-danger)}
  #bfb-panel .warning-text{color:var(--bfb-warning)}
  #bfb-panel .muted-text{color:var(--bfb-muted)}
  #bfb-panel .act.ghost.danger-text{color:var(--bfb-danger)}
  #bfb-panel .act.ghost.warning-text{color:var(--bfb-warning)}
  #bfb-panel .cat-title{font-size:12px;color:var(--bfb-muted);margin:8px 0 4px}
  #bfb-panel code{padding:1px 4px;border-radius:4px;background:var(--bfb-surface-2);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.92em}
  #bfb-panel .switch{display:flex;align-items:center;gap:8px;padding:4px 0;font-size:13px;line-height:1.5;color:var(--bfb-text);cursor:default}
  #bfb-panel .switch input[type="checkbox"]{flex:0 0 auto}
  #bfb-panel input[type="text"],#bfb-panel input[type="number"],#bfb-panel input[type="url"],#bfb-panel select,#bfb-panel textarea{padding:7px 9px;border:1px solid var(--bfb-border);border-radius:8px;background:var(--bfb-surface);color:var(--bfb-text);font:inherit;font-size:13px;outline:none}
  #bfb-panel input[type="text"]:focus,#bfb-panel input[type="number"]:focus,#bfb-panel input[type="url"]:focus,#bfb-panel select:focus,#bfb-panel textarea:focus{border-color:var(--bfb-brand);box-shadow:0 0 0 2px rgba(251,114,153,.18)}
  #bfb-panel input[type="checkbox"]{width:15px;height:15px;accent-color:var(--bfb-brand);margin:0}
  #bfb-panel input[type="number"]{width:92px}
  #bfb-panel .addrow{display:flex;gap:8px;align-items:center}
  #bfb-panel .addrow input{flex:1;min-width:0}
  #bfb-panel .toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  #bfb-panel .act{border:1px solid transparent;border-radius:8px;background:var(--bfb-brand);color:var(--bfb-on-brand);padding:7px 13px;font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}
  #bfb-panel .act:hover{background:var(--bfb-brand-hover)}
  #bfb-panel .act.ghost{background:var(--bfb-surface);color:var(--bfb-text);border-color:var(--bfb-border)}
  #bfb-panel .act.ghost:hover{background:var(--bfb-surface-2)}
  #bfb-panel .act:disabled{opacity:.55;cursor:not-allowed}
  #bfb-panel .numgrid{width:100%;border-collapse:separate;border-spacing:0 6px;font-size:13px}
  #bfb-panel .numgrid th{text-align:left;font-size:11px;font-weight:600;color:var(--bfb-muted);padding:0 4px}
  #bfb-panel .numgrid td{padding:0 4px;color:var(--bfb-text)}
  #bfb-panel .numgrid td:first-child{width:72px;color:var(--bfb-muted)}
  #bfb-panel .numgrid input{width:100%;max-width:120px}
  #bfb-panel .u{font-size:11px;color:var(--bfb-muted);margin-left:4px}

  /* —— 名单字段 —— */
  #bfb-panel .field{padding:0;overflow:hidden}
  #bfb-panel .field-head{display:flex;align-items:center;gap:6px;margin:0;padding:14px 16px;cursor:pointer;user-select:none;font-weight:600}
  #bfb-panel .field-head:hover{background:var(--bfb-surface-2)}
  #bfb-panel .field-head .caret{width:12px;color:var(--bfb-muted);font-size:11px;flex:0 0 auto}
  #bfb-panel .field-head .cnt{margin-left:auto;min-width:22px;text-align:center;font-size:11px;font-weight:600;color:var(--bfb-muted);background:var(--bfb-surface-2);border-radius:999px;padding:1px 7px}
  #bfb-panel .field-body{padding:0 16px 16px}
  #bfb-panel .chip-search{display:flex;gap:6px;align-items:center;margin-top:8px}
  #bfb-panel .chip-search input{flex:1;min-width:0}
  #bfb-panel .chip-search-x{border:1px solid var(--bfb-border);border-radius:8px;background:var(--bfb-surface);color:var(--bfb-muted);cursor:pointer;padding:5px 9px;font:inherit;font-size:12px}
  #bfb-panel .chip-search-x:hover{background:var(--bfb-surface-2);color:var(--bfb-text)}
  #bfb-panel .chip-bar{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  #bfb-panel .chip-act{border:1px solid var(--bfb-border);border-radius:7px;background:var(--bfb-surface);color:var(--bfb-text);padding:4px 9px;font:inherit;font-size:11px;cursor:pointer}
  #bfb-panel .chip-act:hover{background:var(--bfb-surface-2)}
  #bfb-panel .chip-act.primary{background:var(--bfb-brand);border-color:var(--bfb-brand);color:var(--bfb-on-brand)}
  #bfb-panel .chip-act.primary:hover{background:var(--bfb-brand-hover)}
  #bfb-panel .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
  #bfb-panel .chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:4px 6px 4px 9px;border:1px solid var(--bfb-border);border-radius:999px;background:var(--bfb-surface-2);font-size:12px;line-height:1.4;word-break:break-all}
  #bfb-panel .chip.off{opacity:.55;text-decoration:line-through}
  #bfb-panel .chip.off .chip-toggle{text-decoration:none}
  #bfb-panel .chip.sel{outline:2px solid var(--bfb-brand);background:var(--bfb-brand-soft)}
  #bfb-panel .chip.group{border-style:dashed}
  #bfb-panel .chip.uidchip{border-color:var(--bfb-brand)}
  #bfb-panel .chip-toggle{cursor:pointer;color:var(--bfb-muted);font-weight:600;font-size:11px;padding:0 2px}
  #bfb-panel .chip-toggle:hover{color:var(--bfb-brand-strong)}
  #bfb-panel .chip > b:not(.chip-toggle){cursor:pointer;color:var(--bfb-muted);font-weight:600;font-size:11px;padding:0 2px}
  #bfb-panel .chip > b:not(.chip-toggle):hover{color:var(--bfb-danger)}
  #bfb-panel .empty{padding:8px 2px;font-size:12px;color:var(--bfb-muted);line-height:1.6}
  #bfb-panel .stat{font-size:12px;line-height:1.65;color:var(--bfb-muted);word-break:break-word}

  /* —— 记录 / 备份 / 订阅 —— */
  #bfb-panel .log-row{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-bottom:1px solid var(--bfb-border)}
  #bfb-panel .log-row:last-child{border-bottom:0}
  #bfb-panel .log-tx{flex:1;min-width:0;font-size:12px;line-height:1.55;color:var(--bfb-text);word-break:break-word}
  #bfb-panel .log-rs{color:var(--bfb-muted)}
  #bfb-panel .log-src{display:inline-block;margin-right:4px;padding:0 5px;border-radius:4px;font-size:10px;line-height:1.6;background:var(--bfb-surface-2);color:var(--bfb-muted)}
  #bfb-panel .log-src.net{background:var(--bfb-brand-soft);color:var(--bfb-brand-strong)}
  #bfb-panel .log-src.dom{background:var(--bfb-warning-soft);color:var(--bfb-warning)}
  #bfb-panel .log-link{color:var(--bfb-brand-strong);text-decoration:none}
  #bfb-panel .log-link:hover{text-decoration:underline}
  #bfb-panel .log-pass,#bfb-panel .log-undo,#bfb-panel .log-blk{flex:0 0 auto;border:1px solid var(--bfb-border);background:var(--bfb-surface);color:var(--bfb-text);border-radius:6px;padding:3px 7px;font:inherit;font-size:11px;cursor:pointer;white-space:nowrap}
  #bfb-panel .log-pass:hover{background:var(--bfb-surface-2)}
  #bfb-panel .log-undo{color:var(--bfb-success)}
  #bfb-panel .log-blk{color:var(--bfb-danger)}
  #bfb-panel .manage{display:inline-block;font-size:12px;color:var(--bfb-brand-strong);text-decoration:none}
  #bfb-panel .manage:hover{text-decoration:underline}
  #bfb-panel .bfb-sub-row{border:1px solid var(--bfb-border);border-radius:10px;padding:10px 12px;margin-top:8px;background:var(--bfb-surface-2)}
  #bfb-panel .bfb-sub-url{font-size:11px;color:var(--bfb-muted);word-break:break-all;margin-top:4px}
  #bfb-panel .bfb-sub-status{font-size:11px;color:var(--bfb-muted);margin-top:4px}
  #bfb-panel .bfb-listta{width:100%;box-sizing:border-box;resize:vertical;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;line-height:1.5}

  /* —— 关于 —— */
  #bfb-panel .about-line{margin:0 0 8px;font-size:13px;line-height:1.65;color:var(--bfb-text);word-break:break-word}
  #bfb-panel .about-line a{color:var(--bfb-brand-strong);text-decoration:none}
  #bfb-panel .about-line a:hover{text-decoration:underline}
  #bfb-panel .about-steps{margin:6px 0 0;padding-left:20px;font-size:13px;line-height:1.8;color:var(--bfb-text)}
`);
