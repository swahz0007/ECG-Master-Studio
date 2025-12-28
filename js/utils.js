/**
 * ECGViewer - 工具函数模块
 * 通用辅助函数
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.Utils = {
    /**
     * 显示/隐藏加载动画
     */
    showLoader: function (show) {
        var loaderDiv = ECGViewer.Elements.loaderDiv;
        if (loaderDiv) {
            loaderDiv.classList.toggle('hidden', !show);
        }
    },

    /**
     * 显示消息
     * @param {string} id - 消息元素ID
     * @param {string} messageOrKey - 消息内容或翻译键
     * @param {boolean} isError - 是否为错误消息
     * @param {boolean} isKey - 是否为翻译键
     * @param {object} replacements - 占位符替换
     */
    showMessage: function (id, messageOrKey, isError, isKey, replacements) {
        if (isError === undefined) isError = true;
        if (isKey === undefined) isKey = false;
        replacements = replacements || {};

        var el = document.getElementById(id);
        var message = isKey ? ECGViewer.I18n.translate(messageOrKey, replacements) : messageOrKey;
        if (el) {
            el.textContent = message;
            el.className = isError ? 'error-message block' : 'info-message block';
            el.setAttribute('data-translate-message-key', isKey ? messageOrKey : '');
        } else {
            console.warn('Element with ID "' + id + '" not found for message:', message);
        }
    },

    /**
     * 隐藏消息
     */
    hideMessage: function (id) {
        var el = document.getElementById(id);
        if (el) {
            el.classList.add('hidden');
            el.removeAttribute('data-translate-message-key');
        }
    },

    /**
     * 获取XML元素文本内容
     */
    getText: function (element, tagName) {
        var tag = element ? element.getElementsByTagName(tagName)[0] : null;
        return tag ? (tag.textContent || 'N/A') : 'N/A';
    },

    /**
     * 获取XML元素数值内容
     */
    getNumericText: function (element, tagName) {
        var tag = element ? element.getElementsByTagName(tagName)[0] : null;
        var tc = tag ? tag.textContent : null;
        if (tc === null || tc === undefined || tc.trim() === '') return null;
        var n = parseFloat(tc);
        return isNaN(n) ? null : n;
    },

    /**
     * 获取XML元素整数内容
     */
    getIntegerText: function (element, tagName) {
        var tag = element ? element.getElementsByTagName(tagName)[0] : null;
        var tc = tag ? tag.textContent : null;
        if (tc === null || tc === undefined || tc.trim() === '') return null;
        var n = parseInt(tc, 10);
        return isNaN(n) ? null : n;
    },

    /**
     * 从字节数组读取2字节有符号短整数
     * @param {Uint8Array} byteArray - 字节数组
     * @param {number} offset - 偏移量
     * @returns {number} 有符号短整数
     */
    getShortJS: function (byteArray, offset) {
        var value = (byteArray[offset + 1] << 8) | byteArray[offset];
        return value > 0x7FFF ? value - 0x10000 : value;
    }
};

// 便捷函数（全局可用）
function showLoader(show) {
    ECGViewer.Utils.showLoader(show);
}

function showMessage(id, messageOrKey, isError, isKey, replacements) {
    ECGViewer.Utils.showMessage(id, messageOrKey, isError, isKey, replacements);
}

function hideMessage(id) {
    ECGViewer.Utils.hideMessage(id);
}
