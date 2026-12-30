window.__ModuleLoader__.load({
  id: '@local/dsh-screenshot',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const { useState, useRef, useEffect, useLayoutEffect, useSyncExternalStore, useId } = React
    const NS = 'dshScreenshot'
    const API = '/api/dsh-screenshot'
    const ACCENT = '#e53935'
    const HALO = 'rgba(255, 255, 255, 0.94)'

    const en = {
      'button.tooltip': 'Screenshot: drag a region or click a window',
      'button.tooltipBusy': 'Screenshot in progress…',
      'editor.title': 'Annotate screenshot',
      'editor.region': 'Region',
      'editor.window': 'Window',
      'editor.close': 'Close',
      'editor.undo': 'Undo',
      'editor.redo': 'Redo',
      'editor.tools': 'Annotation tools',
      'tool.rect': 'Rectangle',
      'tool.ellipse': 'Ellipse',
      'tool.arrow': 'Arrow',
      'tool.brush': 'Brush',
      'tool.text': 'Text',
      'tool.mosaic': 'Mosaic',
      'tool.crop': 'Crop',
      'editor.textPlaceholder': 'Type text, then click the image to place it',
      'editor.textField': 'Annotation text',
      'editor.canvas': 'Screenshot editing canvas',
      'editor.copy': 'Copy',
      'editor.copying': 'Copying…',
      'editor.save': 'Save PNG',
      'editor.saving': 'Saving…',
      'editor.attach': 'Add to chat',
      'editor.attaching': 'Adding…',
      'editor.openFolder': 'Open folder',
      'editor.opening': 'Opening…',
      'editor.copyShortcut': 'Copy to clipboard (Ctrl+C)',
      'editor.saveShortcut': 'Save PNG (Ctrl+S)',
      'editor.discardTitle': 'Discard changes?',
      'editor.discardBody': 'These annotations have not been added to the chat. Closing now discards them.',
      'editor.keepEditing': 'Keep editing',
      'editor.discard': 'Discard and close',
      'hint.rect': 'Drag on the image to draw a rectangle',
      'hint.ellipse': 'Drag on the image to draw an ellipse',
      'hint.arrow': 'Drag from the tail to the tip to draw an arrow',
      'hint.brush': 'Press and drag to draw freehand',
      'hint.text': 'Type text above, then click the image to place it',
      'hint.mosaic': 'Drag over the area to pixelate; it applies when you release',
      'hint.crop': 'Drag around the area to keep; it crops when you release',
      'hint.textRequired': 'Enter some text first, then click the image',
      'status.copied': 'Copied to the clipboard',
      'status.saved': 'Saved to {path}',
      'status.copyFailed': 'Could not copy the screenshot',
      'status.revealFailed': 'Could not open the screenshot folder',
      'toast.dismiss': 'Dismiss',
      'error.captureBusy': 'Another screenshot is already in progress. Finish or cancel it first.',
      'error.helperMissing': 'The screenshot helper is missing. Reinstall the plugin.',
      'error.unsupported': 'Screenshots are supported only in DSH Desktop on Windows.',
      'error.connection': 'Could not reach DSH. Check the connection and try again.',
      'error.captureFailed': 'Screenshot failed',
      'error.helperFailed': 'The screenshot helper could not start',
      'error.tooLarge': 'The finished image is too large to save (limit 64 MB).',
      'error.saveFailed': 'Could not save the screenshot',
      'error.noUploadAccess': 'This session does not allow adding images.',
      'error.attachUnavailable': 'Attaching is unavailable in this DSH version. You can still copy or save the image.',
      'error.attachBusy': 'The message input is busy. Finish the current send, then try adding again.',
      'error.attachFailed': 'Could not add the screenshot',
      'error.attachRemoved': 'This session has been removed, so the image cannot be added. You can still copy or save it.',
      'error.attachBlocked': 'The message input is blocked in this session.',
      'error.attachPromptDenied': 'This session does not allow sending prompts.',
      'error.attachUnsupportedSession': 'This subagent session cannot receive new image attachments.',
      'error.attachNoSession': 'Open a conversation before adding the screenshot to the chat. You can still copy or save it.',
      'error.hotkeyUnavailable': 'Could not register the global shortcut {hotkey}. Another application may already be using it.',
      'error.tooManyImages': 'This message already has the maximum of {count} images.',
      'error.imageTooLarge': 'The final PNG is larger than the session limit of {size}.',
      'error.messageImagesTooLarge': 'This message would exceed the total image limit of {size}.',
      'error.unsupportedImageType': 'This session does not accept PNG images.',
      'error.unexpected': 'The screenshot plugin hit an unexpected problem.',
      'settings.title': 'Keyboard shortcut',
      'settings.description': 'Take a screenshot from any app without switching to DSH first.',
      'settings.enabled': 'Enable global shortcut',
      'settings.enabledHint': 'Turn off to take screenshots only from the button in the chat input.',
      'settings.shortcutLabel': 'Shortcut',
      'settings.shortcutHint': 'Type a combination such as Alt+Shift+B, or click Record and press it. Use Ctrl, Alt, Shift, or Win plus a letter, number, F1–F24, or Space. Recording temporarily pauses shortcuts.',
      'settings.capturePlaceholder': 'e.g. Alt+Shift+B',
      'settings.recordingPlaceholder': 'Press a shortcut… (Esc cancels)',
      'settings.record': 'Record',
      'settings.cancelRecording': 'Cancel recording',
      'settings.disabledPlaceholder': 'Global shortcut is off',
      'settings.needModifier': 'Include at least one modifier: Ctrl, Alt, Shift, or Win.',
      'settings.unsupportedKey': 'Use a letter, number, F1–F24, or Space.',
      'settings.invalidFormat': 'Enter a valid combination such as Alt+Shift+A: modifiers plus a letter, number, F1–F24, or Space.',
      'settings.invalidShortcut': 'The saved shortcut is not valid. Enter a new valid combination and save, or turn the switch off and save to clear it.',
      'settings.resetDefault': 'Reset to default',
      'settings.save': 'Save',
      'settings.saving': 'Saving…',
      'settings.saved': 'Saved. The new shortcut is active.',
      'settings.savedOff': 'Saved. Global shortcut is off.',
      'settings.saveFailed': 'Could not save the shortcut. Check the connection and try again.',
      'settings.loadFailed': 'Could not load shortcut settings.',
      'settings.retry': 'Retry',
      'settings.loading': 'Loading…',
      'settings.readOnly': 'This profile does not allow shortcut settings to be saved.',
      'settings.current': 'Current: {hotkey}',
      'settings.currentOff': 'Global shortcut is currently off.',
      'settings.registerFailed': 'Windows could not register this shortcut. Another app may be using it; choose a different combination.',
      'settings.registerUnavailable': 'The shortcut is saved, but the screenshot helper is unavailable, so it cannot be registered here.',
      'settings.statusPending': 'Waiting for DSH to register the shortcut…',
      'settings.applying': 'Applying the shortcut…',
      'settings.applyPending': 'Saved, but DSH has not confirmed the new shortcut yet. Refresh the plugin page to check its status.',
    }
    const zh = {
      'button.tooltip': '截图：拖拽选区或单击窗口',
      'button.tooltipBusy': '正在处理截图…',
      'editor.title': '标注截图',
      'editor.region': '区域',
      'editor.window': '窗口',
      'editor.close': '关闭',
      'editor.undo': '撤销',
      'editor.redo': '重做',
      'editor.tools': '标注工具',
      'tool.rect': '矩形',
      'tool.ellipse': '椭圆',
      'tool.arrow': '箭头',
      'tool.brush': '画笔',
      'tool.text': '文字',
      'tool.mosaic': '马赛克',
      'tool.crop': '裁剪',
      'editor.textPlaceholder': '输入文字后在图片上单击放置',
      'editor.textField': '文字内容',
      'editor.canvas': '截图编辑画布',
      'editor.copy': '复制',
      'editor.copying': '正在复制…',
      'editor.save': '保存 PNG',
      'editor.saving': '正在保存…',
      'editor.attach': '添加到对话',
      'editor.attaching': '正在添加…',
      'editor.openFolder': '打开所在文件夹',
      'editor.opening': '正在打开…',
      'editor.copyShortcut': '复制到剪贴板（Ctrl+C）',
      'editor.saveShortcut': '保存为 PNG（Ctrl+S）',
      'editor.discardTitle': '放弃未保存的更改？',
      'editor.discardBody': '当前截图的标注还没有添加到对话，关闭后这些修改将丢失。',
      'editor.keepEditing': '继续编辑',
      'editor.discard': '丢弃并关闭',
      'hint.rect': '在图片上拖拽绘制矩形',
      'hint.ellipse': '在图片上拖拽绘制椭圆',
      'hint.arrow': '从起点拖拽到终点绘制箭头',
      'hint.brush': '按住并拖动进行自由绘制',
      'hint.text': '在上方输入文字后，单击图片放置',
      'hint.mosaic': '框选要打码的区域，松开后生效',
      'hint.crop': '框选要保留的区域，松开即裁剪',
      'hint.textRequired': '请先输入要放置的文字',
      'status.copied': '已复制到剪贴板',
      'status.saved': '已保存到 {path}',
      'status.copyFailed': '复制失败',
      'status.revealFailed': '无法打开截图文件夹',
      'toast.dismiss': '关闭提示',
      'error.captureBusy': '已有截图正在进行，请先完成或取消。',
      'error.helperMissing': '缺少截图助手程序，请重新安装插件。',
      'error.unsupported': '仅支持在 Windows 上的 DSH Desktop 中使用。',
      'error.connection': '无法连接 DSH，请检查连接后重试。',
      'error.captureFailed': '截图失败',
      'error.helperFailed': '无法启动截图助手',
      'error.tooLarge': '导出的图片过大，超过 64 MB 保存上限。',
      'error.saveFailed': '保存截图失败',
      'error.noUploadAccess': '当前会话不允许添加图片。',
      'error.attachUnavailable': '当前 DSH 版本不支持直接附加，仍可复制或保存图片。',
      'error.attachBusy': '输入框正忙，请等待当前发送完成后再添加。',
      'error.attachFailed': '添加截图失败',
      'error.attachRemoved': '该会话已被移除，无法添加图片。仍可复制或保存。',
      'error.attachBlocked': '当前会话的输入框已被阻止。',
      'error.attachPromptDenied': '当前会话不允许发送提示。',
      'error.attachUnsupportedSession': '这个子代理会话不能接收新的图片附件。',
      'error.attachNoSession': '请先打开一个会话，再把截图添加到对话；仍可复制或保存。',
      'error.hotkeyUnavailable': '全局快捷键 {hotkey} 注册失败，可能已被其他程序占用。',
      'error.tooManyImages': '这条消息最多可包含 {count} 张图片。',
      'error.imageTooLarge': '最终 PNG 超过了会话的图片大小上限 {size}。',
      'error.messageImagesTooLarge': '加上这张图片后将超过单条消息的图片总大小上限 {size}。',
      'error.unsupportedImageType': '当前会话不接受 PNG 图片。',
      'error.unexpected': '截图插件遇到意外问题。',
      'settings.title': '全局快捷键',
      'settings.description': '在任意应用中直接唤起截图，无需先切换到 DSH。',
      'settings.enabled': '启用全局快捷键',
      'settings.enabledHint': '关闭后仍可使用对话输入区的截图按钮。',
      'settings.shortcutLabel': '快捷键',
      'settings.shortcutHint': '直接输入组合键（如 Alt+Shift+B），或点击「录制」后按下按键。需包含 Ctrl、Alt、Shift 或 Win，以及字母、数字、F1–F24 或空格；录制时会暂时暂停快捷键。',
      'settings.capturePlaceholder': '例如 Alt+Shift+B',
      'settings.recordingPlaceholder': '请按下快捷键…（Esc 取消）',
      'settings.record': '录制',
      'settings.cancelRecording': '取消录制',
      'settings.disabledPlaceholder': '全局快捷键已关闭',
      'settings.needModifier': '请至少按住一个修饰键：Ctrl、Alt、Shift 或 Win。',
      'settings.unsupportedKey': '请使用字母、数字、F1–F24 或空格。',
      'settings.invalidFormat': '请输入有效的组合键，例如 Alt+Shift+A：修饰键加字母、数字、F1–F24 或空格。',
      'settings.invalidShortcut': '当前保存的快捷键无效。请输入新的有效组合键并保存，或关闭开关后保存以清除。',
      'settings.resetDefault': '恢复默认',
      'settings.save': '保存',
      'settings.saving': '正在保存…',
      'settings.saved': '已保存，新快捷键已生效。',
      'settings.savedOff': '已保存，全局快捷键已关闭。',
      'settings.saveFailed': '保存快捷键失败，请检查连接后重试。',
      'settings.loadFailed': '加载快捷键设置失败。',
      'settings.retry': '重试',
      'settings.loading': '正在加载…',
      'settings.readOnly': '当前配置不允许保存快捷键设置。',
      'settings.current': '当前：{hotkey}',
      'settings.currentOff': '全局快捷键当前已关闭。',
      'settings.registerFailed': 'Windows 无法注册该快捷键，可能已被其他应用占用，请换一个组合键。',
      'settings.registerUnavailable': '快捷键已保存，但截图助手不可用，当前环境无法注册它。',
      'settings.statusPending': '正在等待 DSH 注册快捷键…',
      'settings.applying': '正在应用快捷键…',
      'settings.applyPending': '已保存，但 DSH 尚未确认新快捷键生效，请刷新插件页面后检查状态。',
    }

    const css = `
.dshshot-trigger {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease;
}
.dshshot-trigger svg { display: block; }
.dshshot-trigger:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}
.dshshot-trigger:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dshshot-trigger:disabled { opacity: 0.5; cursor: default; }
.dshshot-root {
  position: fixed;
  inset: 0;
  z-index: 1400;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  pointer-events: auto;
}
.dshshot-mask {
  position: absolute;
  inset: 0;
  background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, 0.55));
  backdrop-filter: var(--dsw-mask-blur, blur(2px));
}
.dshshot-panel {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: min(1280px, calc(100vw - 32px));
  height: min(900px, calc(100vh - 32px));
  max-width: 100%;
  max-height: 100%;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-panel, 14px);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 16px 48px rgba(0, 0, 0, 0.28));
  outline: none;
  font-family: inherit;
}
.dshshot-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px 10px;
  border-bottom: 0.5px solid var(--dsw-alias-border-l1);
}
.dshshot-heading { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dshshot-title { margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; }
.dshshot-meta {
  overflow: hidden;
  max-width: 70vw;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.dshshot-header-actions { flex: none; display: flex; align-items: center; gap: 6px; }
.dshshot-small {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  min-width: 28px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
.dshshot-small:hover:not(:disabled) { background: var(--dsw-alias-bg-base); }
.dshshot-small:focus-visible, .dshshot-tool:focus-visible, .dshshot-btn:focus-visible, .dshshot-link:focus-visible, .dshshot-toast button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dshshot-small:disabled { cursor: default; opacity: 0.45; }
.dshshot-close { padding: 0; font-size: 18px; line-height: 1; }
.dshshot-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
  padding: 9px 18px;
}
.dshshot-tool {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 11px;
  border: 0.5px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
.dshshot-tool:hover:not(:disabled) {
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
}
.dshshot-tool[aria-pressed="true"] {
  border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
.dshshot-tool:disabled { cursor: default; opacity: 0.5; }
.dshshot-text-entry { flex: 1 1 180px; min-width: 170px; max-width: 320px; margin-left: 4px; }
.dshshot-text-entry input {
  box-sizing: border-box;
  width: 100%;
  height: 30px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  outline: none;
  user-select: text;
}
.dshshot-text-entry input:focus {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
}
.dshshot-text-entry input::placeholder { color: var(--dsw-alias-label-secondary); }
.dshshot-stage {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 18px;
  overflow: hidden;
  background: var(--dsw-alias-bg-base);
}
.dshshot-canvas {
  display: block;
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  user-select: none;
  touch-action: none;
  cursor: crosshair;
  outline: none;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 2px 14px rgba(0, 0, 0, 0.15);
}
.dshshot-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  padding: 10px 18px 14px;
  border-top: 0.5px solid var(--dsw-alias-border-l1);
}
.dshshot-status {
  flex: 1 1 240px;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.dshshot-status-text[data-kind="error"] { color: var(--dsw-alias-state-error-primary); }
.dshshot-status-text[data-kind="success"] { color: var(--dsw-alias-state-success-primary); }
.dshshot-status-text[data-kind="warn"] { color: var(--dsw-alias-state-warn-primary); }
.dshshot-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-brand-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
.dshshot-link:disabled { cursor: default; opacity: 0.5; }
.dshshot-actions { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.dshshot-btn {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  padding: 0 14px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
.dshshot-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dshshot-btn:disabled { cursor: default; opacity: 0.5; }
.dshshot-btn-primary {
  border-color: transparent;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
  font-weight: 600;
}
.dshshot-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.dshshot-btn-danger {
  border-color: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-state-error-primary);
}
.dshshot-btn-danger:hover:not(:disabled) {
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
}
.dshshot-confirm {
  position: absolute;
  inset: 0;
  z-index: 5;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, 0.45));
}
.dshshot-confirm-card {
  box-sizing: border-box;
  width: min(360px, 100%);
  padding: 18px 20px 16px;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 16px 48px rgba(0, 0, 0, 0.28));
}
.dshshot-confirm-title { margin: 0 0 6px; font-size: 15px; line-height: 22px; font-weight: 600; }
.dshshot-confirm-body { margin: 0 0 16px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dshshot-confirm-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.dshshot-toast {
  position: fixed;
  top: 20px;
  left: 50%;
  z-index: 1500;
  box-sizing: border-box;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: min(640px, calc(100vw - 32px));
  padding: 10px 10px 10px 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 12px 32px rgba(0, 0, 0, 0.25));
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.dshshot-toast[data-kind="error"] { border-color: var(--dsw-alias-state-error-primary); }
.dshshot-toast button {
  flex: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
}
.dshshot-toast button:hover { background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
.dshshot-settings {
  display: flex;
  flex-direction: column;
  max-width: 640px;
  color: var(--dsw-alias-label-primary);
}
.dshshot-settings-title {
  margin: 0 0 4px;
  font-size: 14px;
  line-height: 22px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dshshot-settings-description {
  margin: 0 0 10px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dshshot-settings-current {
  margin: 0 0 10px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshshot-settings-readonly {
  margin: 0 0 6px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshshot-settings-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.dshshot-settings-toggle-copy { min-width: 0; }
.dshshot-settings-label {
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dshshot-settings-hint {
  margin: 2px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshshot-settings-switch {
  box-sizing: border-box;
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 999px;
  corner-shape: round;
  background: var(--dsw-alias-border-l3);
  cursor: pointer;
}
.dshshot-settings-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); }
.dshshot-settings-switch:disabled { opacity: 0.5; cursor: default; }
.dshshot-settings-switch-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  corner-shape: round;
  background: var(--dsw-alias-switch-thumb);
  transition: transform 120ms ease, background 120ms ease;
}
.dshshot-settings-switch[aria-checked="true"] .dshshot-settings-switch-thumb {
  transform: translateX(16px);
  background: var(--dsw-alias-label-primary-foreground);
}
.dshshot-settings-field {
  padding: 12px 0;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.dshshot-settings-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}
.dshshot-settings-input {
  flex: 1 1 220px;
  min-width: 0;
  box-sizing: border-box;
  height: 34px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l4);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  outline: none;
  cursor: text;
}
.dshshot-settings-input[data-recording="true"] {
  border-color: var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
}
.dshshot-settings-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dshshot-settings-input[readonly] { cursor: default; }
.dshshot-settings-input:disabled { color: var(--dsw-alias-label-tertiary); cursor: default; opacity: 0.65; }
.dshshot-settings-input[aria-invalid="true"] { border-color: var(--dsw-alias-state-error-primary); }
.dshshot-settings-record {
  flex: none;
  box-sizing: border-box;
  height: 34px;
  padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l3);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
.dshshot-settings-record:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dshshot-settings-record[aria-pressed="true"] {
  border-color: var(--dsw-alias-brand-primary);
  color: var(--dsw-alias-brand-primary);
}
.dshshot-settings-record:disabled { opacity: 0.45; cursor: default; }
.dshshot-settings-link {
  flex: none;
  padding: 4px 2px;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;
}
.dshshot-settings-link:hover:not(:disabled) { color: var(--dsw-alias-label-primary); }
.dshshot-settings-link:disabled { opacity: 0.45; cursor: default; }
.dshshot-settings-error {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
}
.dshshot-settings-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.dshshot-settings-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding-top: 14px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.dshshot-settings-save {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 14px;
  border: 0;
  border-radius: 8px;
  background: var(--dsw-alias-button-primary-fill);
  color: var(--dsw-alias-label-primary-foreground);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  font-weight: 600;
  cursor: pointer;
}
.dshshot-settings-save:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
.dshshot-settings-save:disabled { opacity: 0.4; cursor: default; }
.dshshot-settings-notice {
  flex: 1 1 220px;
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.dshshot-settings-notice[data-kind="error"] { color: var(--dsw-alias-state-error-primary); }
.dshshot-settings-notice[data-kind="success"] { color: var(--dsw-alias-state-success-primary); }
.dshshot-settings-muted {
  margin: 0;
  padding: 12px 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dshshot-settings-switch:focus-visible, .dshshot-settings-input:focus-visible, .dshshot-settings-record:focus-visible, .dshshot-settings-link:focus-visible, .dshshot-settings-save:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
@media (max-width: 560px) {
  .dshshot-root { padding: 8px; }
  .dshshot-panel { width: calc(100vw - 16px); height: calc(100vh - 16px); }
  .dshshot-header, .dshshot-tools, .dshshot-footer { padding-left: 12px; padding-right: 12px; }
  .dshshot-stage { padding: 6px 12px; }
  .dshshot-actions { width: 100%; }
  .dshshot-actions .dshshot-btn { flex: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .dshshot-trigger { transition: none; }
  .dshshot-settings-switch-thumb { transition: none; }
}
`

    class ShotError extends Error {
      constructor(code, message, status) {
        super(message || code)
        this.name = 'ShotError'
        this.code = code
        this.status = status || 0
      }
    }

    function errorText(error, t, fallback) {
      const code = error && typeof error.code === 'string' ? error.code : ''
      const map = {
        'capture-busy': 'error.captureBusy',
        'helper-missing': 'error.helperMissing',
        'unsupported-platform': 'error.unsupported',
        'connection': 'error.connection',
        'capture-failed': 'error.captureFailed',
        'helper-failed': 'error.helperFailed',
        'too-large': 'error.tooLarge',
        'write-failed': 'error.saveFailed',
        'no-upload-access': 'error.noUploadAccess',
        'attach-unavailable': 'error.attachUnavailable',
        'attach-busy': 'error.attachBusy',
        'attach-failed': 'error.attachFailed',
      }
      const detail = error && typeof error.message === 'string' ? error.message.trim() : ''
      const localizedDetail = {
        'attach-removed': true,
        'attach-no-session': true,
        'attach-blocked': true,
        'attach-prompt-denied': true,
        'attach-unsupported-session': true,
        'too-many-images': true,
        'image-too-large': true,
        'message-images-too-large': true,
        'unsupported-image-type': true,
      }
      if (localizedDetail[code] && detail !== '') return detail
      const key = map[code] || fallback || 'error.unexpected'
      let text = t(key)
      if (detail !== '' && (code === 'capture-failed' || code === 'attach-failed' || code === 'write-failed')) {
        text += ': ' + detail
      }
      return text
    }

    async function apiRequest(pathname, options) {
      const url = new URL(pathname, document.baseURI).href
      const transport = globalThis.__DSH_TRANSPORT__ && typeof globalThis.__DSH_TRANSPORT__.fetch === 'function'
        ? globalThis.__DSH_TRANSPORT__.fetch
        : function (input, init) { return globalThis.fetch(input, init) }
      let response
      try {
        response = await transport(url, Object.assign({ credentials: 'same-origin' }, options || {}))
      } catch (error) {
        throw new ShotError('connection', 'Network request failed')
      }
      let payload = null
      try { payload = await response.json() } catch (error) { payload = null }
      if (response.ok && payload && payload.ok === true) return payload.value
      const serverError = payload && payload.error
      throw new ShotError(
        serverError && typeof serverError.code === 'string' ? serverError.code : 'request-failed',
        serverError && typeof serverError.message === 'string' ? serverError.message : 'HTTP ' + response.status,
        response.status,
      )
    }

    function jsonPost(pathname, body) {
      return apiRequest(pathname, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body || {}),
      })
    }

    function base64ToBlob(base64, type) {
      const binary = atob(base64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      return new Blob([bytes], { type: type })
    }

    function loadImage(url) {
      return new Promise(function (resolve, reject) {
        const img = new Image()
        img.onload = function () { resolve(img) }
        img.onerror = function () { reject(new Error('The captured image could not be decoded.')) }
        img.src = url
      })
    }

    function pad2(value) { return String(value).padStart(2, '0') }
    function screenshotFileName(date) {
      const d = date || new Date()
      return 'Screenshot_' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds()) + '.png'
    }
    function formatBytes(bytes) {
      if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB'
      if (bytes >= 1024 * 1024) {
        const mb = bytes / (1024 * 1024)
        return (mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10) + ' MB'
      }
      return Math.max(1, Math.round(bytes / 1024)) + ' KB'
    }

    const DEFAULT_HOTKEY = 'Alt+Shift+A'

    function captureShortcutFromEvent(event) {
      if (event.key === 'Escape' || event.key === 'Tab') return { cancel: true }
      if (event.key === 'Shift' || event.key === 'Control' || event.key === 'Alt' || event.key === 'Meta' || event.key === 'OS') {
        return { modifierOnly: true }
      }
      const code = typeof event.code === 'string' ? event.code : ''
      const key = typeof event.key === 'string' ? event.key : ''
      let token = ''
      const letter = /^Key([A-Z])$/.exec(code)
      if (letter) token = /^[a-zA-Z]$/.test(key) ? key.toUpperCase() : letter[1]
      if (!token) {
        const digit = /^Digit([0-9])$/.exec(code) || /^Numpad([0-9])$/.exec(code)
        if (digit) token = /^[0-9]$/.test(key) ? key : digit[1]
      }
      if (!token) {
        const fn = /^F([1-9]|1[0-9]|2[0-4])$/.exec(code) || /^F([1-9]|1[0-9]|2[0-4])$/.exec(key.toUpperCase())
        if (fn) token = 'F' + fn[1]
      }
      if (!token && (code === 'Space' || key === ' ')) token = 'Space'
      if (!token) return { error: 'unsupported' }
      const modifiers = []
      if (event.ctrlKey) modifiers.push('Ctrl')
      if (event.altKey) modifiers.push('Alt')
      if (event.shiftKey) modifiers.push('Shift')
      if (event.metaKey) modifiers.push('Win')
      if (modifiers.length === 0) return { error: 'modifier' }
      return { value: modifiers.concat(token).join('+') }
    }

    function normalizeShortcutText(text) {
      if (typeof text !== 'string') return null
      const trimmed = text.trim()
      if (trimmed === '') return { value: '', enabled: false }
      const parts = trimmed.split('+').map(function (part) { return part.trim() })
      if (parts.length < 2 || parts.some(function (part) { return part === '' })) return null
      const modifiers = new Set()
      let token = ''
      for (let index = 0; index < parts.length; index += 1) {
        const part = parts[index]
        const lower = part.toLowerCase()
        let modifier = ''
        if (lower === 'ctrl' || lower === 'control') modifier = 'Ctrl'
        else if (lower === 'alt') modifier = 'Alt'
        else if (lower === 'shift') modifier = 'Shift'
        else if (lower === 'win' || lower === 'windows') modifier = 'Win'
        if (modifier !== '') {
          modifiers.add(modifier)
          continue
        }
        if (index !== parts.length - 1 || token !== '') return null
        if (/^[a-z0-9]$/i.test(part)) token = part.toUpperCase()
        else if (/^f([1-9]|1\d|2[0-4])$/i.test(part)) token = part.toUpperCase()
        else if (lower === 'space') token = 'Space'
        else return null
      }
      if (modifiers.size === 0 || token === '') return null
      return {
        value: ['Ctrl', 'Alt', 'Shift', 'Win'].filter(function (item) { return modifiers.has(item) }).concat(token).join('+'),
        enabled: true,
      }
    }

    function readSettledSettings(predicate, timeoutMs) {
      const deadline = Date.now() + timeoutMs
      const attempt = async function (last) {
        if (Date.now() >= deadline) return { value: last, settled: false }
        try {
          const value = await jsonPost(API + '/settings', { action: 'read' })
          if (value && predicate(value)) return { value: value, settled: true }
          last = value || last
        } catch (error) { /* the Host may be restarting the plugin after a save */ }
        await new Promise(function (resolve) { setTimeout(resolve, 220) })
        return attempt(last)
      }
      return attempt(null)
    }

    function ShortcutSettings(props) {
      const t = props.t
      const idBase = useId().replace(/:/g, '')
      const inputId = 'dshshot-shortcut-input-' + idBase
      const inputHintId = 'dshshot-shortcut-hint-' + idBase
      const inputErrorId = 'dshshot-shortcut-error-' + idBase
      const enabledHintId = 'dshshot-settings-enabled-hint-' + idBase
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState(false)
      const [data, setData] = useState(null)
      const [draft, setDraft] = useState('')
      const [enabled, setEnabled] = useState(false)
      const [recording, setRecording] = useState(false)
      const [captureError, setCaptureError] = useState('')
      const [saving, setSaving] = useState(false)
      const [saveError, setSaveError] = useState('')
      const [notice, setNotice] = useState(null)
      const aliveRef = useRef(true)
      const seqRef = useRef(0)
      const inputRef = useRef(null)
      const nativeRecordQueue = useRef(Promise.resolve())
      const hostRecordQueue = useRef(Promise.resolve())
      const shortcuts = props.shortcuts

      const queueNativeRecording = function (active) {
        if (!shortcuts || typeof shortcuts.recording !== 'function') return Promise.resolve()
        nativeRecordQueue.current = nativeRecordQueue.current.then(function () {
          return Promise.resolve(shortcuts.recording(active)).catch(function () {})
        }, function () { return Promise.resolve() })
        return nativeRecordQueue.current
      }

      const queueHostRecording = function (active) {
        hostRecordQueue.current = hostRecordQueue.current.then(function () {
          return jsonPost(API + '/settings', { action: active ? 'record-start' : 'record-stop' }).catch(function () {})
        }, function () { return Promise.resolve() })
        return hostRecordQueue.current
      }

      const applySnapshot = function (value) {
        setData(value)
        setDraft(value.valid ? value.hotkey : '')
        setEnabled(value.valid ? value.enabled : false)
      }

      const load = async function () {
        const seq = ++seqRef.current
        setLoading(true)
        setLoadError(false)
        setSaveError('')
        setNotice(null)
        const result = await readSettledSettings(function (value) {
          return !value.valid || !value.enabled || value.status === 'ok' || value.status === 'error' || value.status === 'unavailable'
        }, 2400)
        if (!aliveRef.current || seq !== seqRef.current) return
        if (!result.value || typeof result.value.hotkey !== 'string') {
          setLoading(false)
          setLoadError(true)
          return
        }
        applySnapshot(result.value)
        setLoading(false)
      }

      useEffect(function () {
        aliveRef.current = true
        void load()
        return function () {
          aliveRef.current = false
          seqRef.current += 1
        }
      }, [])

      useEffect(function () {
        if (!recording) return undefined
        void queueNativeRecording(true)
        void queueHostRecording(true)
        const keepAlive = setInterval(function () { void queueHostRecording(true) }, 10000)
        return function () {
          clearInterval(keepAlive)
          void queueNativeRecording(false)
          void queueHostRecording(false)
        }
      }, [recording])

      useEffect(function () {
        if (recording && inputRef.current) {
          try { inputRef.current.focus() } catch (error) { /* ignore */ }
        }
      }, [recording])

      useEffect(function () {
        if (loading || saving || !data || !data.enabled || data.status !== 'pending') return undefined
        let cancelled = false
        let timer = null
        const poll = async function () {
          if (cancelled || !aliveRef.current) return
          try {
            const value = await jsonPost(API + '/settings', { action: 'read' })
            if (cancelled || !aliveRef.current) return
            if (value && value.valid && value.hotkey === data.hotkey && value.enabled === data.enabled) {
              setData(function (previous) {
                if (!previous || previous.hotkey !== value.hotkey || previous.enabled !== value.enabled) return previous
                return value
              })
              if (value.status === 'ok') {
                setNotice(function (previous) {
                  return previous && previous.kind === 'info' ? { kind: 'success', text: t('settings.saved') } : previous
                })
              } else if (value.status === 'error') {
                setNotice({ kind: 'error', text: t('settings.registerFailed') })
              } else if (value.status === 'unavailable') {
                setNotice({ kind: 'error', text: t('settings.registerUnavailable') })
              }
              if (value.status !== 'pending') return
            }
          } catch (error) { /* the Host may still be restarting; keep polling while pending */ }
          if (!cancelled && aliveRef.current) timer = setTimeout(poll, 800)
        }
        timer = setTimeout(poll, 800)
        return function () {
          cancelled = true
          if (timer !== null) clearTimeout(timer)
        }
      }, [data, loading, saving])

      const disabled = loading || saving || !data || !data.configurable
      const savedValue = data && data.valid && data.enabled ? data.hotkey : ''
      const parsedDraft = normalizeShortcutText(draft)
      const draftValue = enabled ? (parsedDraft !== null ? parsedDraft.value : draft.trim()) : ''
      const dirty = Boolean(data) && (!data.valid || draftValue !== savedValue)
      const formatError = !recording && Boolean(data) && enabled && draft.trim() !== '' && parsedDraft === null
      const defaultHotkey = data && typeof data.defaultHotkey === 'string' && data.defaultHotkey !== ''
        ? data.defaultHotkey
        : DEFAULT_HOTKEY
      const currentMessage = captureError || (!recording
        ? (formatError ? t('settings.invalidFormat') : (data && !data.valid ? t('settings.invalidShortcut') : ''))
        : '')
      let footerKind = ''
      let footerText = ''
      if (saveError !== '') {
        footerKind = 'error'
        footerText = saveError
      } else if (notice !== null) {
        footerKind = notice.kind
        footerText = notice.text
      } else if (data && data.status === 'error') {
        footerKind = 'error'
        footerText = t('settings.registerFailed')
      } else if (data && data.status === 'unavailable') {
        footerKind = 'error'
        footerText = t('settings.registerUnavailable')
      } else if (data && data.status === 'pending') {
        footerKind = 'info'
        footerText = t('settings.statusPending')
      }

      const clearFeedback = function () {
        setSaveError('')
        setNotice(null)
      }

      const toggleEnabled = function () {
        if (disabled) return
        setEnabled(function (previous) { return !previous })
        setRecording(false)
        setCaptureError('')
        clearFeedback()
      }

      const toggleRecording = function () {
        if (disabled || !enabled) return
        if (recording) {
          setRecording(false)
          return
        }
        setCaptureError('')
        setRecording(true)
      }

      const handleDraftChange = function (event) {
        setDraft(event.target.value)
        setCaptureError('')
        clearFeedback()
      }

      const handleShortcutBlur = function () {
        if (recording) setRecording(false)
      }

      const handleShortcutKeyDown = function (event) {
        if (!recording || disabled || !enabled) return
        if (event.key === 'Tab') {
          setRecording(false)
          return
        }
        event.preventDefault()
        event.stopPropagation()
        if (event.repeat) return
        const captured = captureShortcutFromEvent(event)
        if (captured.modifierOnly) return
        if (captured.cancel) {
          setRecording(false)
          setCaptureError('')
          return
        }
        if (captured.value) {
          setDraft(captured.value)
          setRecording(false)
          setCaptureError('')
          clearFeedback()
          return
        }
        if (captured.error === 'modifier') setCaptureError(t('settings.needModifier'))
        else setCaptureError(t('settings.unsupportedKey'))
      }

      const resetDefault = function () {
        if (disabled) return
        setEnabled(true)
        setDraft(defaultHotkey)
        setRecording(false)
        setCaptureError('')
        clearFeedback()
      }

      const save = async function () {
        if (disabled || saving || !dirty) return
        let desired = ''
        if (enabled) {
          const normalized = normalizeShortcutText(draft)
          if (normalized === null || normalized.value === '') {
            setCaptureError(t('settings.invalidFormat'))
            return
          }
          desired = normalized.value
        }
        const seq = ++seqRef.current
        setSaving(true)
        setSaveError('')
        setNotice(null)
        let writeError = null
        try {
          await jsonPost(API + '/settings', { action: 'write', hotkey: desired })
        } catch (error) {
          if (!aliveRef.current || seq !== seqRef.current) return
          const definite = error && (error.code === 'invalid-hotkey' || error.code === 'settings-unavailable'
            || error.code === 'write-failed' || error.status === 422)
          if (definite) {
            setSaving(false)
            if (error.code === 'invalid-hotkey') setSaveError(t('settings.invalidFormat'))
            else if (error.code === 'settings-unavailable') setSaveError(t('settings.readOnly'))
            else setSaveError(t('settings.saveFailed'))
            return
          }
          writeError = error || new Error('The write response was lost.')
        }
        if (!aliveRef.current || seq !== seqRef.current) return
        setNotice({ kind: 'info', text: t('settings.applying') })
        const settled = await readSettledSettings(function (value) {
          if (!value.valid) return false
          const current = value.enabled ? value.hotkey : ''
          return current === desired && (desired === '' || value.status === 'ok' || value.status === 'error' || value.status === 'unavailable')
        }, 6000)
        if (!aliveRef.current || seq !== seqRef.current) return
        if (settled.settled && settled.value && settled.value.valid) {
          applySnapshot(settled.value)
          if (settled.value.status === 'error') {
            setNotice({ kind: 'error', text: t('settings.registerFailed') })
          } else if (settled.value.status === 'unavailable') {
            setNotice({ kind: 'error', text: t('settings.registerUnavailable') })
          } else {
            setNotice({ kind: 'success', text: desired === '' ? t('settings.savedOff') : t('settings.saved') })
          }
        } else if (writeError !== null) {
          setSaving(false)
          setSaveError(t('settings.saveFailed'))
          return
        } else {
          setData(function (previous) {
            return Object.assign({}, previous, { hotkey: desired, enabled: desired !== '', valid: true, status: desired === '' ? 'off' : 'pending' })
          })
          setDraft(desired)
          setEnabled(desired !== '')
          setNotice({ kind: 'info', text: t('settings.applyPending') })
        }
        setSaving(false)
      }

      if (loading) {
        return h('div', { className: 'dshshot-settings' },
          h('p', { className: 'dshshot-settings-muted', role: 'status' }, t('settings.loading')))
      }
      if (loadError || !data) {
        return h('div', { className: 'dshshot-settings' },
          h('p', { className: 'dshshot-settings-muted', role: 'alert' }, t('settings.loadFailed')),
          h('button', { type: 'button', className: 'dshshot-settings-link', onClick: function () { void load() } }, t('settings.retry')))
      }

      const describedBy = inputHintId + (currentMessage !== '' ? ' ' + inputErrorId : '')
      const placeholder = !enabled
        ? t('settings.disabledPlaceholder')
        : recording
          ? t('settings.recordingPlaceholder')
          : t('settings.capturePlaceholder')
      return h('div', { className: 'dshshot-settings' },
        h('h3', { className: 'dshshot-settings-title' }, t('settings.title')),
        h('p', { className: 'dshshot-settings-description' }, t('settings.description')),
        h('p', { className: 'dshshot-settings-current', role: 'status' },
          data.enabled ? t('settings.current', { hotkey: data.hotkey }) : t('settings.currentOff')),
        data.configurable ? null : h('p', { className: 'dshshot-settings-readonly', role: 'status' }, t('settings.readOnly')),
        h('div', { className: 'dshshot-settings-toggle-row' },
          h('div', { className: 'dshshot-settings-toggle-copy' },
            h('div', { className: 'dshshot-settings-label' }, t('settings.enabled')),
            h('div', { id: enabledHintId, className: 'dshshot-settings-hint' }, t('settings.enabledHint'))),
          h('button', {
            type: 'button',
            role: 'switch',
            className: 'dshshot-settings-switch',
            'aria-checked': enabled ? 'true' : 'false',
            'aria-label': t('settings.enabled'),
            'aria-describedby': enabledHintId,
            disabled: disabled,
            onClick: toggleEnabled,
          }, h('span', { className: 'dshshot-settings-switch-thumb', 'aria-hidden': true }))),
        h('div', { className: 'dshshot-settings-field' },
          h('label', { className: 'dshshot-settings-label', htmlFor: inputId }, t('settings.shortcutLabel')),
          h('div', { className: 'dshshot-settings-row' },
            h('input', {
              ref: inputRef,
              id: inputId,
              className: 'dshshot-settings-input',
              type: 'text',
              readOnly: recording,
              value: recording ? '' : (enabled ? draft : ''),
              placeholder: placeholder,
              autoComplete: 'off',
              autoCorrect: 'off',
              autoCapitalize: 'off',
              spellCheck: false,
              'data-recording': recording ? 'true' : 'false',
              'aria-invalid': currentMessage !== '' ? 'true' : 'false',
              'aria-describedby': describedBy,
              disabled: disabled || !enabled,
              onChange: handleDraftChange,
              onBlur: handleShortcutBlur,
              onKeyDown: handleShortcutKeyDown,
            }),
            h('button', {
              type: 'button',
              className: 'dshshot-settings-record',
              'aria-pressed': recording ? 'true' : 'false',
              disabled: disabled || !enabled,
              onMouseDown: function (event) { event.preventDefault() },
              onClick: toggleRecording,
            }, recording ? t('settings.cancelRecording') : t('settings.record')),
            h('button', {
              type: 'button',
              className: 'dshshot-settings-link',
              disabled: disabled,
              onClick: resetDefault,
            }, t('settings.resetDefault'))),
          h('p', { id: inputHintId, className: 'dshshot-settings-hint' }, t('settings.shortcutHint')),
          h('span', { className: 'dshshot-settings-sr-only', role: 'status', 'aria-live': 'polite' },
            recording ? t('settings.recordingPlaceholder') : ''),
          currentMessage !== '' ? h('p', { id: inputErrorId, className: 'dshshot-settings-error', role: 'alert' }, currentMessage) : null),
        h('div', { className: 'dshshot-settings-footer' },
          h('button', {
            type: 'button',
            className: 'dshshot-settings-save',
            disabled: disabled || !dirty || (enabled && (draft.trim() === '' || parsedDraft === null)),
            onClick: function () { void save() },
          }, saving ? t('settings.saving') : t('settings.save')),
          footerText !== ''
            ? h('p', {
              className: 'dshshot-settings-notice',
              'data-kind': footerKind,
              role: footerKind === 'error' ? 'alert' : 'status',
            }, footerText)
            : null))
    }

    function createStore(ctx, t) {
      let state = Object.freeze({ phase: 'idle', editor: null, toast: null })
      const listeners = new Set()
      let target = null
      let seq = 0
      const publish = function (patch) {
        state = Object.freeze(Object.assign({}, state, patch))
        for (const listener of Array.from(listeners)) listener()
      }
      const dismissToast = function (id) {
        if (state.toast && state.toast.id === id) publish({ toast: null })
      }
      let pollTimer = null
      let pollingStopped = false
      let lastHotkeyError = ''
      const activeLang = function () {
        const active = ctx.locale && typeof ctx.locale.getLocale === 'function' ? ctx.locale.getLocale().active : ''
        return typeof active === 'string' && active.toLowerCase().startsWith('zh') ? 'zh' : 'en'
      }
      const openPayload = async function (value, targetForEditor) {
        let url = null
        try {
          const blob = base64ToBlob(value.imageBase64, 'image/png')
          url = URL.createObjectURL(blob)
          const img = await loadImage(url)
          const editor = {
            id: ++seq,
            url: url,
            img: img,
            width: img.naturalWidth || value.width,
            height: img.naturalHeight || value.height,
            mode: value.mode || 'region',
            windowTitle: value.windowTitle || '',
            target: targetForEditor,
          }
          publish({ phase: 'idle', editor: editor })
          try { if (typeof window !== 'undefined' && typeof window.focus === 'function') window.focus() } catch (error) { /* ignore */ }
          return true
        } catch (error) {
          if (url !== null) { try { URL.revokeObjectURL(url) } catch (cleanupError) { /* ignore */ } }
          const text = errorText(error, t, 'error.captureFailed')
          publish({ phase: 'idle', toast: { id: ++seq, kind: 'error', text: text } })
          return false
        }
      }
      const pollOnce = async function () {
        pollTimer = null
        if (pollingStopped) return
        try {
          if (state.phase === 'idle' && state.editor === null) {
            const value = await jsonPost(API + '/poll', { lang: activeLang() })
            if (pollingStopped) return
            if (value && typeof value.hotkeyError === 'string' && value.hotkeyError !== '') {
              if (value.hotkeyError !== lastHotkeyError) {
                lastHotkeyError = value.hotkeyError
                publish({
                  toast: {
                    id: ++seq,
                    kind: 'error',
                    text: t('error.hotkeyUnavailable', { hotkey: typeof value.hotkey === 'string' ? value.hotkey : '' }),
                  },
                })
              }
            } else if (value) {
              lastHotkeyError = ''
            }
            if (value && value.event) {
              if (value.event.error) {
                publish({
                  toast: {
                    id: ++seq,
                    kind: 'error',
                    text: errorText({ code: 'capture-failed', message: String(value.event.error) }, t, 'error.captureFailed'),
                  },
                })
              } else if (state.editor === null) {
                await openPayload(value.event, target)
              }
            }
          }
        } catch (error) { /* polling is best effort; the next tick retries */ }
        if (!pollingStopped) pollTimer = setTimeout(pollOnce, 700)
      }
      return {
        subscribe(listener) {
          listeners.add(listener)
          return function () { listeners.delete(listener) }
        },
        getSnapshot() { return state },
        dismissToast,
        setTarget(next) { target = next },
        startPolling() {
          if (pollingStopped || pollTimer !== null) return
          void pollOnce()
        },
        async capture() {
          if (state.phase !== 'idle' || state.editor !== null) return
          const snapshotTarget = target
          if (!snapshotTarget) return
          publish({ phase: 'capturing', toast: null })
          let value
          try {
            value = await jsonPost(API + '/capture', { lang: activeLang() })
          } catch (error) {
            const text = errorText(error, t, 'error.captureFailed')
            publish({ phase: 'idle', toast: { id: ++seq, kind: 'error', text: text } })
            return
          }
          if (!value || value.cancelled === true) {
            publish({ phase: 'idle' })
            return
          }
          await openPayload(value, snapshotTarget)
        },
        closeEditor(id) {
          const editor = state.editor
          if (!editor) return
          if (id !== undefined && editor.id !== id) return
          try { URL.revokeObjectURL(editor.url) } catch (e) { /* ignore */ }
          publish({ editor: null })
        },
        draftImageStats(ids) {
          let count = 0
          let bytes = 0
          try {
            const conversation = ctx.get('conversation')
            if (conversation && typeof conversation.resolveDraftAttachments === 'function') {
              const list = conversation.resolveDraftAttachments(Array.isArray(ids) ? ids : [])
              for (const attachment of list || []) {
                if (attachment && attachment.kind === 'image' && attachment.file && Number.isFinite(attachment.file.size)) {
                  count += 1
                  bytes += attachment.file.size
                }
              }
            }
          } catch (error) { /* the limits pre-check is best effort; the Host still enforces its own limits */ }
          return { count: count, bytes: bytes }
        },
        attachImage(editor, file) {
          const capturedTarget = editor && editor.target
          const tg = target && capturedTarget && target.sessionId === capturedTarget.sessionId
            ? Object.assign({}, capturedTarget, target)
            : capturedTarget
          if (!tg) throw new ShotError('attach-no-session', t('error.attachNoSession'))
          const conversation = ctx.get('conversation')
          if (!conversation || typeof conversation.createDrafts !== 'function') {
            throw new ShotError('attach-unavailable', 'conversation.createDrafts is unavailable')
          }
          if (tg.uploadAllowed === false) throw new ShotError('no-upload-access', 'Image uploads are not allowed')
          if (tg.promptAllowed === false) throw new ShotError('attach-prompt-denied', t('error.attachPromptDenied'))
          if (tg.phase === 'adjudicating' || tg.phase === 'submitting' || tg.phase === 'sending') {
            throw new ShotError('attach-busy', 'The message input is busy')
          }
          let liveSession = null
          let sessionsService = null
          try {
            sessionsService = ctx.get('sessions') || null
            if (sessionsService && typeof sessionsService.binding === 'function') {
              const binding = sessionsService.binding(tg.sessionId)
              if (binding && binding.session && typeof binding.session.getSnapshot === 'function') {
                liveSession = binding.session.getSnapshot()
              }
            }
          } catch (error) { liveSession = null }
          if (sessionsService && typeof sessionsService.binding === 'function' && !liveSession) {
            throw new ShotError('attach-removed', t('error.attachRemoved'))
          }
          if (liveSession) {
            if (liveSession.removed) throw new ShotError('attach-removed', t('error.attachRemoved'))
            if (liveSession.subagent !== null && liveSession.subagent !== undefined
              && (!liveSession.subagent.address || liveSession.subagent.address.mode !== 'continuable')) {
              throw new ShotError('attach-unsupported-session', t('error.attachUnsupportedSession'))
            }
          }
          let block
          try {
            if (conversation.blocks && typeof conversation.blocks.storeFor === 'function') {
              block = conversation.blocks.storeFor(tg.sessionId).getSnapshot()
            }
          } catch (error) { block = undefined }
          if (block !== undefined) {
            throw new ShotError('attach-blocked', typeof block.reason === 'string' && block.reason !== '' ? block.reason : t('error.attachBlocked'))
          }
          const limits = tg.imageLimits
          if (limits && typeof limits === 'object') {
            const mediaTypes = Array.isArray(limits.mediaTypes) ? limits.mediaTypes : []
            if (mediaTypes.length > 0 && mediaTypes.indexOf('image/png') === -1) {
              throw new ShotError('unsupported-image-type', t('error.unsupportedImageType'))
            }
            if (Number.isFinite(limits.maxImagesPerMessage)
              && (tg.draftImageCount || 0) + 1 > limits.maxImagesPerMessage) {
              throw new ShotError('too-many-images', t('error.tooManyImages', { count: limits.maxImagesPerMessage }))
            }
            if (Number.isFinite(limits.maxImageBytes) && file.size > limits.maxImageBytes) {
              throw new ShotError('image-too-large', t('error.imageTooLarge', { size: formatBytes(limits.maxImageBytes) }))
            }
            if (Number.isFinite(limits.maxMessageImageBytes)
              && (tg.draftImageBytes || 0) + file.size > limits.maxMessageImageBytes) {
              throw new ShotError('message-images-too-large', t('error.messageImagesTooLarge', { size: formatBytes(limits.maxMessageImageBytes) }))
            }
          }
          const uploadImages = liveSession ? liveSession.subagent === null : tg.uploadImages !== false
          let drafts = []
          try {
            drafts = conversation.createDrafts(tg.sessionId, [file], uploadImages)
          } catch (error) {
            throw new ShotError('attach-failed', error && error.message ? error.message : String(error))
          }
          let accepted = false
          try {
            accepted = Boolean(tg.inputActions && typeof tg.inputActions.addAttachments === 'function'
              && tg.inputActions.addAttachments(drafts.map(function (draft) { return draft.id })))
          } catch (error) {
            accepted = false
          }
          if (!accepted) {
            try {
              if (typeof conversation.releaseDraftAttachments === 'function') conversation.releaseDraftAttachments(drafts)
            } catch (error) { /* ignore */ }
            throw new ShotError('attach-busy', 'The input refused the attachment')
          }
          return true
        },
        dispose() {
          pollingStopped = true
          if (pollTimer !== null) { clearTimeout(pollTimer); pollTimer = null }
          if (state.editor) { try { URL.revokeObjectURL(state.editor.url) } catch (e) { /* ignore */ } }
          listeners.clear()
        },
      }
    }

    function TriggerIcon() {
      return h('svg', { width: 17, height: 17, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', {
          d: 'M3 7V4.5A1.5 1.5 0 0 1 4.5 3H7 M13 3h2.5A1.5 1.5 0 0 1 17 4.5V7 M17 13v2.5a1.5 1.5 0 0 1-1.5 1.5H13 M7 17H4.5A1.5 1.5 0 0 1 3 15.5V13',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
        h('circle', { cx: 10, cy: 10, r: 2.6, fill: 'currentColor' }))
    }

    function CaptureButton(props) {
      const store = props.store
      const t = props.t
      const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot)
      const subagent = props.useSession(function (session) { return session.subagent }) ?? null
      const removed = props.useSession(function (session) { return session.removed }) ?? false
      const uploadAllowed = props.useAccess('fileUploads/upload') !== false
      const promptAllowed = props.useAccess('session/prompt') !== false
      const phase = props.useInput(function (input) { return input.phase })
      const attachmentIds = props.useInput(function (input) { return input.attachmentIds })
      const imageLimits = props.useProjection('imageLimits')
      const sessionId = props.sessionId
      const inputActions = props.inputActions
      useEffect(function () {
        const stats = store.draftImageStats(attachmentIds)
        store.setTarget({
          sessionId: sessionId,
          inputActions: inputActions,
          uploadAllowed: uploadAllowed,
          promptAllowed: promptAllowed,
          removed: removed,
          uploadImages: subagent === null,
          phase: phase,
          imageLimits: imageLimits,
          draftImageCount: stats.count,
          draftImageBytes: stats.bytes,
        })
        return function () { store.setTarget(null) }
      }, [store, sessionId, inputActions, uploadAllowed, promptAllowed, removed, subagent, phase, attachmentIds, imageLimits])
      const busy = snapshot.phase === 'capturing' || snapshot.editor !== null
      return h('button', {
        type: 'button',
        className: 'dshshot-trigger',
        'data-dshshot-trigger': 'true',
        title: busy ? t('button.tooltipBusy') : t('button.tooltip'),
        'aria-label': busy ? t('button.tooltipBusy') : t('button.tooltip'),
        'aria-disabled': busy ? 'true' : 'false',
        disabled: busy,
        onClick: function () {
          if (busy) return
          store.capture()
        },
      }, h(TriggerIcon))
    }

    function NoticeToast(props) {
      const toast = props.toast
      const store = props.store
      const t = props.t
      useEffect(function () {
        const timer = setTimeout(function () { store.dismissToast(toast.id) }, 7000)
        return function () { clearTimeout(timer) }
      }, [toast.id, store])
      return h('div', { className: 'dshshot-toast', 'data-kind': toast.kind, role: toast.kind === 'error' ? 'alert' : 'status' },
        h('span', null, toast.text),
        h('button', { type: 'button', onClick: function () { store.dismissToast(toast.id) }, 'aria-label': t('toast.dismiss'), title: t('toast.dismiss') }, '×'))
    }

    function ScreenshotLayer(props) {
      const store = props.store
      const t = props.t
      const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot)
      const content = []
      if (snapshot.editor) {
        content.push(h(Editor, { key: snapshot.editor.id, editor: snapshot.editor, store: store, t: t }))
      }
      if (snapshot.toast) {
        content.push(h(NoticeToast, { key: snapshot.toast.id, toast: snapshot.toast, store: store, t: t }))
      }
      content.unshift(h('style', { key: 'dshshot-style' }, css))
      return ReactDOM.createPortal(h(React.Fragment, null, content), document.body)
    }

    function clamp(value, min, max) { return Math.max(min, Math.min(max, value)) }
    function normalizeBox(a, b) {
      return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) }
    }
    function clampBox(box, width, height) {
      const x = clamp(box.x, 0, width)
      const y = clamp(box.y, 0, height)
      return { x: x, y: y, w: clamp(box.w - Math.max(0, -box.x), 0, width - x), h: clamp(box.h - Math.max(0, -box.y), 0, height - y) }
    }
    function clientToImage(canvas, event) {
      const rect = canvas.getBoundingClientRect()
      const sx = rect.width > 0 ? canvas.width / rect.width : 1
      const sy = rect.height > 0 ? canvas.height / rect.height : 1
      return {
        x: clamp((event.clientX - rect.left) * sx, 0, canvas.width),
        y: clamp((event.clientY - rect.top) * sy, 0, canvas.height),
      }
    }
    function imageScale(canvas) {
      const rect = canvas.getBoundingClientRect()
      return rect.width > 0 ? canvas.width / rect.width : 1
    }

    function pixelate(g, box, block) {
      const canvas = g.canvas
      const x = clamp(Math.floor(box.x), 0, canvas.width)
      const y = clamp(Math.floor(box.y), 0, canvas.height)
      const x2 = clamp(Math.ceil(box.x + box.w), 0, canvas.width)
      const y2 = clamp(Math.ceil(box.y + box.h), 0, canvas.height)
      const w = x2 - x, h = y2 - y
      if (w < 1 || h < 1) return
      const size = Math.max(2, Math.floor(block))
      let image
      try { image = g.getImageData(x, y, w, h) } catch (error) { return }
      const data = image.data
      for (let by = 0; by < h; by += size) {
        for (let bx = 0; bx < w; bx += size) {
          const yEnd = Math.min(h, by + size)
          const xEnd = Math.min(w, bx + size)
          let r = 0, gr = 0, b = 0, n = 0
          for (let yy = by; yy < yEnd; yy++) {
            let idx = (yy * w + bx) * 4
            for (let xx = bx; xx < xEnd; xx++, idx += 4) {
              r += data[idx]; gr += data[idx + 1]; b += data[idx + 2]; n++
            }
          }
          r = Math.round(r / n); gr = Math.round(gr / n); b = Math.round(b / n)
          for (let yy = by; yy < yEnd; yy++) {
            let idx = (yy * w + bx) * 4
            for (let xx = bx; xx < xEnd; xx++, idx += 4) {
              data[idx] = r; data[idx + 1] = gr; data[idx + 2] = b; data[idx + 3] = 255
            }
          }
        }
      }
      g.putImageData(image, x, y)
    }

    function strokeTwice(g, width, trace) {
      g.save()
      g.lineJoin = 'round'
      g.lineCap = 'round'
      g.strokeStyle = HALO
      g.lineWidth = width + Math.max(2, width * 0.5)
      trace(g)
      g.stroke()
      g.strokeStyle = ACCENT
      g.lineWidth = width
      trace(g)
      g.stroke()
      g.restore()
    }

    function drawArrow(g, a) {
      const dx = a.x2 - a.x1, dy = a.y2 - a.y1
      const length = Math.sqrt(dx * dx + dy * dy)
      if (length < 1) return
      const angle = Math.atan2(dy, dx)
      const head = Math.max(14, a.width * 5)
      const cap = Math.min(head, length)
      const baseX = a.x2 - Math.cos(angle) * cap
      const baseY = a.y2 - Math.sin(angle) * cap
      const half = cap * 0.45
      const px = -Math.sin(angle) * half
      const py = Math.cos(angle) * half
      const shaftX = a.x2 - Math.cos(angle) * cap * 0.78
      const shaftY = a.y2 - Math.sin(angle) * cap * 0.78
      const paint = function (color, width) {
        g.save()
        g.lineJoin = 'round'
        g.lineCap = 'round'
        g.strokeStyle = color
        g.fillStyle = color
        g.lineWidth = width
        g.beginPath()
        g.moveTo(a.x1, a.y1)
        g.lineTo(shaftX, shaftY)
        g.stroke()
        g.beginPath()
        g.moveTo(a.x2, a.y2)
        g.lineTo(baseX + px, baseY + py)
        g.lineTo(baseX - px, baseY - py)
        g.closePath()
        g.fill()
        g.stroke()
        g.restore()
      }
      paint(HALO, a.width + Math.max(2, a.width * 0.5))
      paint(ACCENT, a.width)
    }

    function drawAnnotation(g, a) {
      if (a.type === 'rect') {
        strokeTwice(g, a.width, function (ctx) {
          ctx.beginPath()
          ctx.rect(a.x, a.y, a.w, a.h)
        })
      } else if (a.type === 'ellipse') {
        strokeTwice(g, a.width, function (ctx) {
          ctx.beginPath()
          ctx.ellipse(a.x + a.w / 2, a.y + a.h / 2, Math.max(0.1, a.w / 2), Math.max(0.1, a.h / 2), 0, 0, Math.PI * 2)
        })
      } else if (a.type === 'arrow') {
        drawArrow(g, a)
      } else if (a.type === 'brush') {
        if (!a.points || a.points.length === 0) return
        if (a.points.length === 1) {
          const p = a.points[0]
          g.save()
          g.fillStyle = HALO
          g.beginPath()
          g.arc(p.x, p.y, a.width / 2 + Math.max(2, a.width * 0.5) / 2, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = ACCENT
          g.beginPath()
          g.arc(p.x, p.y, a.width / 2, 0, Math.PI * 2)
          g.fill()
          g.restore()
          return
        }
        const trace = function (ctx) {
          const pts = a.points
          ctx.beginPath()
          ctx.moveTo(pts[0].x, pts[0].y)
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i].x + pts[i + 1].x) / 2
            const my = (pts[i].y + pts[i + 1].y) / 2
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my)
          }
          const last = pts[pts.length - 1]
          ctx.lineTo(last.x, last.y)
        }
        strokeTwice(g, a.width, trace)
      } else if (a.type === 'text') {
        g.save()
        g.font = '600 ' + a.size + 'px "Microsoft YaHei UI", "Segoe UI", "PingFang SC", sans-serif'
        g.textBaseline = 'top'
        g.lineJoin = 'round'
        g.strokeStyle = HALO
        g.lineWidth = Math.max(3, a.size * 0.16)
        g.strokeText(a.text, a.x, a.y)
        g.fillStyle = ACCENT
        g.fillText(a.text, a.x, a.y)
        g.restore()
      } else if (a.type === 'mosaic') {
        pixelate(g, { x: a.x, y: a.y, w: a.w, h: a.h }, a.block)
      }
    }

    function drawAnnotated(g, state, withPreview) {
      g.save()
      g.clearRect(0, 0, state.base.width, state.base.height)
      g.drawImage(state.base, 0, 0)
      for (const annotation of state.annotations) drawAnnotation(g, annotation)
      if (withPreview) {
        const width = state.base.width
        const height = state.base.height
        const pts = withPreview.points || []
        if (withPreview.kind === 'shape') {
          if (withPreview.tool === 'arrow') {
            drawArrow(g, { type: 'arrow', x1: withPreview.start.x, y1: withPreview.start.y, x2: withPreview.current.x, y2: withPreview.current.y, width: withPreview.width })
          } else {
            const box = normalizeBox(withPreview.start, withPreview.current)
            if (withPreview.tool === 'rect') drawAnnotation(g, { type: 'rect', x: box.x, y: box.y, w: box.w, h: box.h, width: withPreview.width })
            else if (withPreview.tool === 'ellipse') drawAnnotation(g, { type: 'ellipse', x: box.x, y: box.y, w: box.w, h: box.h, width: withPreview.width })
          }
        } else if (withPreview.kind === 'brush') {
          drawAnnotation(g, { type: 'brush', points: pts, width: withPreview.width })
        } else if (withPreview.kind === 'mosaic') {
          const box = normalizeBox(withPreview.start, withPreview.current)
          const scale = Math.max(1, width / Math.max(1, g.canvas.getBoundingClientRect().width || width))
          g.save()
          g.fillStyle = 'rgba(229, 57, 53, 0.12)'
          g.fillRect(box.x, box.y, box.w, box.h)
          g.setLineDash([8 * scale, 6 * scale])
          g.strokeStyle = HALO
          g.lineWidth = 3 * scale
          g.strokeRect(box.x, box.y, box.w, box.h)
          g.strokeStyle = ACCENT
          g.lineWidth = 1.5 * scale
          g.strokeRect(box.x, box.y, box.w, box.h)
          g.restore()
        } else if (withPreview.kind === 'crop') {
          const box = normalizeBox(withPreview.start, withPreview.current)
          const x = clamp(box.x, 0, width), y = clamp(box.y, 0, height)
          const w = clamp(box.w, 0, width - x), h = clamp(box.h, 0, height - y)
          g.save()
          g.fillStyle = 'rgba(0, 0, 0, 0.55)'
          g.fillRect(0, 0, width, y)
          g.fillRect(0, y + h, width, height - (y + h))
          g.fillRect(0, y, x, h)
          g.fillRect(x + w, y, width - (x + w), h)
          g.strokeStyle = HALO
          g.lineWidth = Math.max(2, width / 500)
          g.strokeRect(x, y, w, h)
          g.strokeStyle = ACCENT
          g.lineWidth = Math.max(1, width / 1000)
          g.strokeRect(x, y, w, h)
          g.restore()
        }
      }
      g.restore()
    }

    const TOOLS = ['rect', 'ellipse', 'arrow', 'brush', 'text', 'mosaic', 'crop']

    function Editor(props) {
      const editor = props.editor
      const store = props.store
      const t = props.t
      const canvasRef = useRef(null)
      const panelRef = useRef(null)
      const textInputRef = useRef(null)
      const discardCancelRef = useRef(null)
      const stateRef = useRef(null)
      const undoRef = useRef([])
      const redoRef = useRef([])
      const liveRef = useRef(null)
      const busyRef = useRef(null)
      const discardConfirmRef = useRef(false)
      const initializedRef = useRef(false)
      const actionsRef = useRef({})
      const [tool, setTool] = useState('rect')
      const [textValue, setTextValue] = useState('')
      const [busy, setBusyState] = useState(null)
      const [status, setStatus] = useState(null)
      const [lastSavedPath, setLastSavedPath] = useState(null)
      const [discardConfirm, setDiscardConfirm] = useState(false)
      const [dims, setDims] = useState({ w: editor.width, h: editor.height })
      const [rev, setRev] = useState(0)
      const titleId = 'dshshot-title-' + editor.id
      const discardTitleId = 'dshshot-discard-' + editor.id

      const setBusy = function (value) {
        busyRef.current = value
        setBusyState(value)
      }
      const bump = function () { setRev(function (v) { return v + 1 }) }

      const renderNow = function () {
        const canvas = canvasRef.current
        const state = stateRef.current
        if (!canvas || !state) return
        if (canvas.width !== state.base.width) canvas.width = state.base.width
        if (canvas.height !== state.base.height) canvas.height = state.base.height
        const g = canvas.getContext('2d')
        drawAnnotated(g, state, liveRef.current)
      }

      useLayoutEffect(function () {
        if (initializedRef.current) return
        initializedRef.current = true
        const base = document.createElement('canvas')
        base.width = editor.img.naturalWidth
        base.height = editor.img.naturalHeight
        base.getContext('2d').drawImage(editor.img, 0, 0)
        stateRef.current = { base: base, annotations: [] }
        undoRef.current = []
        redoRef.current = []
        setDims({ w: base.width, h: base.height })
        renderNow()
        if (panelRef.current) panelRef.current.focus()
      }, [])

      const addAnnotation = function (annotation) {
        const current = stateRef.current
        undoRef.current.push(current)
        if (undoRef.current.length > 40) undoRef.current.shift()
        redoRef.current = []
        stateRef.current = { base: current.base, annotations: current.annotations.concat([annotation]) }
        setStatus(null)
        renderNow()
        bump()
      }

      const commitCrop = function (box) {
        const current = stateRef.current
        const base = current.base
        const x = clamp(Math.round(box.x), 0, base.width - 1)
        const y = clamp(Math.round(box.y), 0, base.height - 1)
        const w = clamp(Math.round(box.w), 1, base.width - x)
        const h = clamp(Math.round(box.h), 1, base.height - y)
        if (w < 8 || h < 8) { renderNow(); return }
        const flat = document.createElement('canvas')
        flat.width = base.width
        flat.height = base.height
        drawAnnotated(flat.getContext('2d'), current, null)
        const nextBase = document.createElement('canvas')
        nextBase.width = w
        nextBase.height = h
        nextBase.getContext('2d').drawImage(flat, x, y, w, h, 0, 0, w, h)
        undoRef.current.push(current)
        if (undoRef.current.length > 40) undoRef.current.shift()
        redoRef.current = []
        stateRef.current = { base: nextBase, annotations: [] }
        setStatus(null)
        setDims({ w: w, h: h })
        renderNow()
        bump()
      }

      const undo = function () {
        if (busyRef.current || stateRef.current === null) return
        const previous = undoRef.current.pop()
        if (!previous) return
        liveRef.current = null
        redoRef.current.push(stateRef.current)
        stateRef.current = previous
        setStatus(null)
        setDims({ w: previous.base.width, h: previous.base.height })
        renderNow()
        bump()
      }

      const redo = function () {
        if (busyRef.current || stateRef.current === null) return
        const next = redoRef.current.pop()
        if (!next) return
        liveRef.current = null
        undoRef.current.push(stateRef.current)
        stateRef.current = next
        setStatus(null)
        setDims({ w: next.base.width, h: next.base.height })
        renderNow()
        bump()
      }

      const requestClose = function () {
        if (busyRef.current) return
        if (undoRef.current.length > 0) {
          discardConfirmRef.current = true
          setDiscardConfirm(true)
          return
        }
        store.closeEditor(editor.id)
      }

      const cancelDiscard = function () {
        discardConfirmRef.current = false
        setDiscardConfirm(false)
        if (panelRef.current) panelRef.current.focus()
      }

      const confirmDiscard = function () {
        if (busyRef.current) return
        discardConfirmRef.current = false
        setDiscardConfirm(false)
        store.closeEditor(editor.id)
      }

      const flattenToBlob = function () {
        return new Promise(function (resolve, reject) {
          const state = stateRef.current
          if (!state) { reject(new Error('The screenshot is not ready.')); return }
          const out = document.createElement('canvas')
          out.width = state.base.width
          out.height = state.base.height
          drawAnnotated(out.getContext('2d'), state, null)
          out.toBlob(function (blob) {
            if (blob) resolve(blob)
            else reject(new Error('PNG export failed.'))
          }, 'image/png')
        })
      }

      const copy = async function () {
        if (busyRef.current) return
        setBusy('copy')
        try {
          const blob = await flattenToBlob()
          if (!navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof globalThis.ClipboardItem !== 'function') {
            throw new Error('Clipboard image API is unavailable.')
          }
          await navigator.clipboard.write([new globalThis.ClipboardItem({ 'image/png': blob })])
          setStatus({ kind: 'success', text: t('status.copied') })
        } catch (error) {
          setStatus({ kind: 'error', text: t('status.copyFailed') + ': ' + (error && error.message ? error.message : String(error)) })
        } finally {
          setBusy(null)
        }
      }

      const save = async function () {
        if (busyRef.current) return
        setBusy('save')
        try {
          const blob = await flattenToBlob()
          const value = await apiRequest(API + '/save', {
            method: 'POST',
            headers: { 'content-type': 'image/png' },
            body: blob,
          })
          setLastSavedPath(value.path)
          setStatus({ kind: 'success', text: t('status.saved', { path: value.path }) })
        } catch (error) {
          setStatus({ kind: 'error', text: errorText(error, t, 'error.saveFailed') })
        } finally {
          setBusy(null)
        }
      }

      const reveal = async function () {
        if (busyRef.current || lastSavedPath === null) return
        setBusy('reveal')
        try {
          await jsonPost(API + '/reveal', { path: lastSavedPath })
        } catch (error) {
          setStatus({ kind: 'error', text: t('status.revealFailed') + (error && error.message ? ': ' + error.message : '') })
        } finally {
          setBusy(null)
        }
      }

      const attach = async function () {
        if (busyRef.current) return
        setBusy('attach')
        try {
          const blob = await flattenToBlob()
          const file = new File([blob], screenshotFileName(new Date()), { type: 'image/png' })
          store.attachImage(editor, file)
          store.closeEditor(editor.id)
        } catch (error) {
          setStatus({ kind: 'error', text: errorText(error, t, 'error.attachFailed') })
          setBusy(null)
        }
      }

      actionsRef.current = { requestClose: requestClose, cancelDiscard: cancelDiscard, undo: undo, redo: redo, copy: copy, save: save }

      useEffect(function () {
        const handler = function (event) {
          if (event.isComposing || event.keyCode === 229) return
          const target = event.target
          const inInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable === true)
          if (event.key === 'Escape') {
            event.preventDefault()
            if (discardConfirmRef.current) {
              actionsRef.current.cancelDiscard()
            } else if (inInput) {
              if (target && typeof target.blur === 'function') target.blur()
            } else {
              actionsRef.current.requestClose()
            }
            return
          }
          if (inInput || busyRef.current || discardConfirmRef.current) return
          const key = typeof event.key === 'string' ? event.key.toLowerCase() : ''
          const mod = event.ctrlKey || event.metaKey
          if (mod && key === 'z') {
            event.preventDefault()
            if (event.shiftKey) actionsRef.current.redo()
            else actionsRef.current.undo()
          } else if (mod && key === 'y') {
            event.preventDefault()
            actionsRef.current.redo()
          } else if (mod && key === 'c') {
            event.preventDefault()
            actionsRef.current.copy()
          } else if (mod && key === 's') {
            event.preventDefault()
            actionsRef.current.save()
          }
        }
        window.addEventListener('keydown', handler, true)
        return function () { window.removeEventListener('keydown', handler, true) }
      }, [])

      useEffect(function () {
        if (tool === 'text' && textInputRef.current) textInputRef.current.focus()
      }, [tool])

      useEffect(function () {
        if (discardConfirm && discardCancelRef.current) discardCancelRef.current.focus()
      }, [discardConfirm])

      const handlePointerDown = function (event) {
        if (event.button !== 0 || busyRef.current) return
        const canvas = canvasRef.current
        if (!canvas || !stateRef.current) return
        event.preventDefault()
        try { canvas.setPointerCapture(event.pointerId) } catch (error) { /* ignore */ }
        const p = clientToImage(canvas, event)
        const scale = imageScale(canvas)
        if (tool === 'text') {
          const value = textValue.trim()
          if (value === '') {
            setStatus({ kind: 'warn', text: t('hint.textRequired') })
            if (textInputRef.current) textInputRef.current.focus()
            return
          }
          addAnnotation({ type: 'text', x: p.x, y: p.y, text: value, size: Math.max(18, Math.round(22 * scale)) })
          return
        }
        const width = Math.max(2, Math.round(3.5 * scale))
        if (tool === 'brush') {
          liveRef.current = { kind: 'brush', points: [p], width: width }
        } else if (tool === 'mosaic') {
          liveRef.current = { kind: 'mosaic', start: p, current: p, width: width }
        } else if (tool === 'crop') {
          liveRef.current = { kind: 'crop', start: p, current: p, width: width }
        } else {
          liveRef.current = { kind: 'shape', tool: tool, start: p, current: p, width: width }
        }
        renderNow()
      }

      const handlePointerMove = function (event) {
        const live = liveRef.current
        if (!live) return
        const canvas = canvasRef.current
        if (!canvas) return
        event.preventDefault()
        const p = clientToImage(canvas, event)
        if (live.kind === 'brush') {
          const last = live.points[live.points.length - 1]
          if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) >= 0.75) {
            live.points.push(p)
            renderNow()
          }
        } else {
          live.current = p
          renderNow()
        }
      }

      const finishPointer = function (event) {
        const live = liveRef.current
        if (!live) return
        const canvas = canvasRef.current
        if (!canvas) return
        const p = clientToImage(canvas, event)
        liveRef.current = null
        try { canvas.releasePointerCapture(event.pointerId) } catch (error) { /* ignore */ }
        if (live.kind === 'brush') {
          const last = live.points[live.points.length - 1]
          if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) >= 0.5) live.points.push(p)
          addAnnotation({ type: 'brush', points: live.points.slice(), width: live.width })
          return
        }
        live.current = p
        const box = normalizeBox(live.start, live.current)
        if (live.kind === 'crop') {
          if (box.w < 8 || box.h < 8) { renderNow(); return }
          commitCrop(box)
          return
        }
        if (live.kind === 'mosaic') {
          if (box.w < 6 || box.h < 6) { renderNow(); return }
          const base = stateRef.current.base
          const block = Math.max(8, Math.round(Math.min(base.width, base.height) * 0.012))
          addAnnotation({ type: 'mosaic', x: box.x, y: box.y, w: box.w, h: box.h, block: block })
          return
        }
        if (live.kind === 'shape') {
          if (live.tool === 'arrow') {
            if (Math.abs(p.x - live.start.x) + Math.abs(p.y - live.start.y) < 3) { renderNow(); return }
            addAnnotation({ type: 'arrow', x1: live.start.x, y1: live.start.y, x2: p.x, y2: p.y, width: live.width })
          } else {
            if (box.w < 3 || box.h < 3) { renderNow(); return }
            addAnnotation({ type: live.tool, x: box.x, y: box.y, w: box.w, h: box.h, width: live.width })
          }
        }
      }

      const cancelPointer = function (event) {
        if (!liveRef.current) return
        liveRef.current = null
        const canvas = canvasRef.current
        if (canvas) { try { canvas.releasePointerCapture(event.pointerId) } catch (error) { /* ignore */ } }
        renderNow()
      }

      const canUndo = undoRef.current.length > 0
      const canRedo = redoRef.current.length > 0
      const locked = busy !== null
      const meta = dims.w + ' × ' + dims.h + ' · ' + (editor.mode === 'window' ? t('editor.window') : t('editor.region'))
        + (editor.mode === 'window' && editor.windowTitle ? ' · ' + editor.windowTitle : '')
      const hintKey = 'hint.' + tool

      return h('div', { className: 'dshshot-root' },
        h('div', { className: 'dshshot-mask', 'aria-hidden': true }),
        h('div', {
          ref: panelRef,
          className: 'dshshot-panel',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': titleId,
          tabIndex: -1,
          'aria-busy': locked ? 'true' : 'false',
        },
        h('div', { className: 'dshshot-header' },
          h('div', { className: 'dshshot-heading' },
            h('h2', { className: 'dshshot-title', id: titleId }, t('editor.title')),
            h('span', { className: 'dshshot-meta', title: meta }, meta)),
          h('div', { className: 'dshshot-header-actions' },
            h('button', { type: 'button', className: 'dshshot-small', disabled: !canUndo || locked, onClick: undo, title: t('editor.undo') }, t('editor.undo')),
            h('button', { type: 'button', className: 'dshshot-small', disabled: !canRedo || locked, onClick: redo, title: t('editor.redo') }, t('editor.redo')),
            h('button', { type: 'button', className: 'dshshot-small dshshot-close', 'aria-label': t('editor.close'), title: t('editor.close'), disabled: locked, onClick: requestClose }, '×'))),
        h('div', { className: 'dshshot-tools', role: 'toolbar', 'aria-label': t('editor.tools') },
          TOOLS.map(function (name) {
            return h('button', {
              key: name,
              type: 'button',
              className: 'dshshot-tool',
              'aria-pressed': tool === name ? 'true' : 'false',
              disabled: locked,
              onClick: function () { setTool(name); setStatus(null) },
            }, t('tool.' + name))
          }),
          tool === 'text' ? h('div', { className: 'dshshot-text-entry' },
            h('input', {
              ref: textInputRef,
              type: 'text',
              value: textValue,
              maxLength: 200,
              placeholder: t('editor.textPlaceholder'),
              'aria-label': t('editor.textField'),
              onChange: function (event) { setTextValue(event.target.value) },
              onKeyDown: function (event) {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  if (textInputRef.current) textInputRef.current.blur()
                }
              },
            })) : null),
        h('div', { className: 'dshshot-stage' },
          h('canvas', {
            ref: canvasRef,
            className: 'dshshot-canvas',
            'aria-label': t('editor.canvas'),
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: finishPointer,
            onPointerCancel: cancelPointer,
          })),
        h('div', { className: 'dshshot-footer' },
          h('div', { className: 'dshshot-status', role: 'status', 'aria-live': 'polite' },
            status !== null
              ? h('span', { className: 'dshshot-status-text', 'data-kind': status.kind }, status.text)
              : h('span', { className: 'dshshot-hint' }, t(hintKey)),
            lastSavedPath !== null ? h('button', { type: 'button', className: 'dshshot-link', disabled: locked, onClick: reveal }, busy === 'reveal' ? t('editor.opening') : t('editor.openFolder')) : null),
          discardConfirm ? h('div', {
            className: 'dshshot-confirm',
            role: 'alertdialog',
            'aria-modal': 'true',
            'aria-labelledby': discardTitleId,
          },
          h('div', { className: 'dshshot-confirm-card' },
            h('h3', { className: 'dshshot-confirm-title', id: discardTitleId }, t('editor.discardTitle')),
            h('p', { className: 'dshshot-confirm-body' }, t('editor.discardBody')),
            h('div', { className: 'dshshot-confirm-actions' },
              h('button', { ref: discardCancelRef, type: 'button', className: 'dshshot-btn', onClick: cancelDiscard }, t('editor.keepEditing')),
              h('button', { type: 'button', className: 'dshshot-btn dshshot-btn-danger', onClick: confirmDiscard }, t('editor.discard'))))) : null,
          h('div', { className: 'dshshot-actions' },
            h('button', { type: 'button', className: 'dshshot-btn', disabled: locked, onClick: copy, title: t('editor.copyShortcut') }, busy === 'copy' ? t('editor.copying') : t('editor.copy')),
            h('button', { type: 'button', className: 'dshshot-btn', disabled: locked, onClick: save, title: t('editor.saveShortcut') }, busy === 'save' ? t('editor.saving') : t('editor.save')),
            h('button', { type: 'button', className: 'dshshot-btn dshshot-btn-primary', disabled: locked, onClick: attach }, busy === 'attach' ? t('editor.attaching') : t('editor.attach'))))))
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        ctx.effect(function () {
          return ctx.locale.register(NS, { en: en, zh: zh, ja: en, es: en, fr: en, de: en, ru: en, pt: en })
        }, 'dsh-screenshot: locale')
        const store = createStore(ctx, t)
        const shortcuts = typeof ctx.get === 'function' ? ctx.get('shortcuts') : undefined
        ctx.effect(function () { return function () { store.dispose() } }, 'dsh-screenshot: editor store')
        store.startPolling()
        ctx.slots.inject('conversation.input.left', function () {
          return ctx.slots.register({
            name: 'conversation.input.left',
            id: 'dsh-screenshot.capture',
            order: 40,
            locale: NS,
            inject: function () { return { store: store } },
          }, CaptureButton)
        })
        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({
            name: 'shell.overlay',
            id: 'dsh-screenshot.layer',
            locale: NS,
            inject: function () { return { store: store } },
          }, ScreenshotLayer)
        })
        ctx.slots.inject('plugins.bundle.config', function () {
          return ctx.slots.register({
            name: 'plugins.bundle.config',
            key: '@local/dsh-screenshot',
            locale: NS,
            inject: function () { return { shortcuts: shortcuts } },
          }, ShortcutSettings)
        })
      },
    }
  },
})
