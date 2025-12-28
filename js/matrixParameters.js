/**
 * ECGViewer - Matrix参数模块
 * 解析和显示Matrix测量参数
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.MatrixParameters = {
    // 全局测量定义
    globalMeasurementDefinitions: [
        { index: 1, key: 'pon', nameZh: 'P波起始', nameEn: 'P-wave Onset', unit: 'samples' },
        { index: 2, key: 'poff', nameZh: 'P波结束', nameEn: 'P-wave Offset', unit: 'samples' },
        { index: 3, key: 'qon', nameZh: 'Q波起始', nameEn: 'Q-Onset', unit: 'samples' },
        { index: 4, key: 'qoff', nameZh: 'QRS结束', nameEn: 'QRS Offset', unit: 'samples' },
        { index: 5, key: 'ton', nameZh: 'T波起始', nameEn: 'T-Onset', unit: 'samples' },
        { index: 6, key: 'toff', nameZh: 'T波结束', nameEn: 'T-Offset', unit: 'samples' },
        { index: 7, key: 'nqrs', nameZh: 'QRS波群计数', nameEn: 'Number of QRS Complexes', unit: '' },
        { index: 8, key: 'qrsdur', nameZh: 'QRS时限', nameEn: 'QRS Duration', unit: 'ms' },
        { index: 9, key: 'qt', nameZh: 'QT间期', nameEn: 'QT Interval', unit: 'ms' },
        { index: 10, key: 'qtc', nameZh: '校正QT间期', nameEn: 'QTc', unit: 'ms' },
        { index: 11, key: 'print', nameZh: 'PR间期', nameEn: 'PR Interval', unit: 'ms' },
        { index: 12, key: 'vrate', nameZh: '心室率', nameEn: 'Ventricular Rate', unit: 'bpm' },
        { index: 13, key: 'avgrr', nameZh: '平均R-R间期', nameEn: 'Average R-R Interval', unit: 'ms' }
    ],

    // 导联参数映射
    perleadMeasPython: {
        0: 'PONA', 1: 'PAMP', 2: 'PDUR', 3: 'bmPAR', 4: 'bmPI', 5: "P'AMP", 6: "P'DUR",
        7: 'bmPPAR', 8: 'bmPPI', 9: 'QAMP', 10: 'QDUR', 11: 'bmQAR', 12: 'bmQI', 13: 'RAMP',
        14: 'RDUR', 15: 'bmRAR', 16: 'bmRI', 17: 'SAMP', 18: 'SDUR', 19: 'bmSAR', 20: 'bmSI',
        21: "R'AMP", 22: "R'DUR", 23: 'bmRPAR', 24: 'bmRPI', 25: "S'AMP", 26: "S'DUR",
        27: 'bmSPAR', 28: 'bmSPI', 29: 'STJ', 30: 'STM', 31: 'STE', 32: 'MXSTA', 33: 'MNSTA',
        34: 'SPTA', 35: 'QRSA', 36: 'QRSDEF', 37: 'MAXRA', 38: 'MAXSA', 39: 'TAMP', 40: 'TDUR',
        41: 'bmTAR', 42: 'bmTI', 43: "T'AMP", 44: 'TPDUR', 45: 'bmTPAR', 46: 'bmTPI',
        47: 'TEND', 48: 'PAREA', 49: 'QRSAR', 50: 'TAREA', 51: 'QRSINT', 52: 'BITFLG'
    },

    // 参数标签
    paramLabels: {
        'PONA': { zh: "P波起始点幅值", en: "P Wave amplitude at P-onset" },
        'PAMP': { zh: "P波振幅", en: "P wave amplitude" },
        'PDUR': { zh: "P波时限", en: "P wave duration" },
        'bmPAR': { zh: "P波面积 (第一时相)", en: "P wave area (Phase 1)" },
        'bmPI': { zh: "P波内在偏转", en: "P wave intrinsicoid" },
        "P'AMP": { zh: "P'波振幅", en: "P Prime amplitude" },
        "P'DUR": { zh: "P'波时限", en: "P Prime duration" },
        'bmPPAR': { zh: "P'波面积", en: "P Prime area" },
        'bmPPI': { zh: "P'波内在偏转", en: "P Prime intrinsicoid" },
        'QAMP': { zh: "Q波振幅", en: "Q wave amplitude" },
        'QDUR': { zh: "Q波时限", en: "Q wave duration" },
        'bmQAR': { zh: "Q波面积", en: "Q wave area" },
        'bmQI': { zh: "Q波内在偏转", en: "Q intrinsicoid" },
        'RAMP': { zh: "R波振幅", en: "R amplitude" },
        'RDUR': { zh: "R波时限", en: "R duration" },
        'bmRAR': { zh: "R波面积", en: "R wave area" },
        'bmRI': { zh: "R波内在偏转", en: "R intrinsicoid" },
        'SAMP': { zh: "S波振幅", en: "S amplitude" },
        'SDUR': { zh: "S波时限", en: "S duration" },
        'bmSAR': { zh: "S波面积", en: "S wave area" },
        'bmSI': { zh: "S波内在偏转", en: "S intrinsicoid" },
        "R'AMP": { zh: "R'波振幅", en: "R Prime amplitude" },
        "R'DUR": { zh: "R'波时限", en: "R Prime duration" },
        'bmRPAR': { zh: "R'波面积", en: "R Prime wave area" },
        'bmRPI': { zh: "R'波内在偏转", en: "R Prime intrinsicoid" },
        "S'AMP": { zh: "S'波振幅", en: "S Prime amplitude" },
        "S'DUR": { zh: "S'波时限", en: "S Prime duration" },
        'bmSPAR': { zh: "S'波面积", en: "S Prime wave area" },
        'bmSPI': { zh: "S'波内在偏转", en: "S Prime intrinsicoid" },
        'STJ': { zh: "ST段J点", en: "ST segment J point" },
        'STM': { zh: "ST段中点", en: "ST segment midpoint" },
        'STE': { zh: "ST段终点", en: "ST segment end point" },
        'MXSTA': { zh: "ST段最大偏移", en: "ST segment maximum deviation" },
        'MNSTA': { zh: "ST段最小偏移", en: "ST segment minimum deviation" },
        'SPTA': { zh: "特殊T波幅度", en: "Special T wave amplitude" },
        'QRSA': { zh: "QRS波群面积", en: "QRS complex area" },
        'QRSDEF': { zh: "QRS波群定义", en: "QRS complex definition" },
        'MAXRA': { zh: "最大R波振幅", en: "Maximum R wave amplitude" },
        'MAXSA': { zh: "最大S波振幅", en: "Maximum S wave amplitude" },
        'TAMP': { zh: "T波振幅", en: "T wave amplitude" },
        'TDUR': { zh: "T波时限", en: "T wave duration" },
        'bmTAR': { zh: "T波面积", en: "T wave area" },
        'bmTI': { zh: "T波内在偏转", en: "T wave intrinsicoid" },
        "T'AMP": { zh: "T'波振幅", en: "T Prime amplitude" },
        'TPDUR': { zh: "T'波时限", en: "T Prime duration" },
        'bmTPAR': { zh: "T'波面积", en: "T Prime wave area" },
        'bmTPI': { zh: "T'波内在偏转", en: "T Prime intrinsicoid" },
        'TEND': { zh: "T波终点", en: "T wave end point" },
        'PAREA': { zh: "P波总面积", en: "Total P wave area" },
        'QRSAR': { zh: "QRS波群总面积", en: "Total QRS complex area" },
        'TAREA': { zh: "T波总面积", en: "Total T wave area" },
        'QRSINT': { zh: "QRS波群积分", en: "QRS complex integral" },
        'BITFLG': { zh: "位标志", en: "Bit flags" }
    },

    // 参数分组
    parameterGroups: [
        { name: "P波参数", params: ['PONA', 'PAMP', 'PDUR', 'bmPI'] },
        { name: "P'波参数", params: ["P'AMP", "P'DUR", 'bmPPAR', 'bmPPI'] },
        { name: "QRS波群 - Q波参数", params: ['QAMP', 'QDUR', 'bmQAR', 'bmQI'] },
        { name: "QRS波群 - R波参数", params: ['RAMP', 'RDUR', 'bmRAR', 'bmRI'] },
        { name: "QRS波群 - S波参数", params: ['SAMP', 'SDUR', 'bmSAR', 'bmSI'] },
        { name: "QRS波群 - R'波参数", params: ["R'AMP", "R'DUR", 'bmRPAR', 'bmRPI'] },
        { name: "QRS波群 - S'波参数", params: ["S'AMP", "S'DUR", 'bmSPAR', 'bmSPI'] },
        { name: "QRS波群 - 其他参数", params: ['QRSDEF', 'MAXRA', 'MAXSA', 'QRSINT'] },
        { name: "ST段参数", params: ['STJ', 'STM', 'STE', 'MXSTA', 'MNSTA'] },
        { name: "T波参数", params: ['TAMP', 'TDUR', 'bmTI', 'TEND'] },
        { name: "T'波参数", params: ["T'AMP", 'TPDUR', 'bmTPAR', 'bmTPI'] },
        { name: "特殊T波参数", params: ['SPTA'] },
        { name: "波形面积参数汇总", params: ['bmPAR', 'PAREA', 'bmTAR', 'TAREA', 'QRSA', 'QRSAR'] },
        { name: "标志位参数", params: ['BITFLG'] }
    ],

    /**
     * 解析Matrix参数
     */
    parseMatrixParameters: function (xmlDoc) {
        var State = ECGViewer.State;
        var Utils = ECGViewer.Utils;
        var self = this;

        var measurementMatrixNode = xmlDoc.querySelector("MeasurementMatrix");
        if (!measurementMatrixNode || !measurementMatrixNode.textContent) {
            console.warn("未找到MeasurementMatrix标签或其内容为空");
            State.parsedMatrixDataStore = [];
            State.parsedGlobalDataStore = {};
            return;
        }

        try {
            console.log("开始解析MeasurementMatrix数据");
            var base64Text = measurementMatrixNode.textContent.trim();
            if (base64Text === "") {
                console.warn("MeasurementMatrix标签内容为空白");
                State.parsedMatrixDataStore = [];
                State.parsedGlobalDataStore = {};
                return;
            }

            var binaryString = atob(base64Text);
            var len = binaryString.length;
            var bytes = new Uint8Array(len);
            for (var i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            console.log('已解码MeasurementMatrix Base64数据，共 ' + len + ' 字节');

            // 解析全局测量值
            var globalDataHeaderSize = 36;
            if (bytes.length < globalDataHeaderSize) {
                console.warn("解码后的MeasurementMatrix数据太短，无法包含全局参数头");
                State.parsedMatrixDataStore = [];
                State.parsedGlobalDataStore = {};
                return;
            }

            State.parsedGlobalDataStore = {};
            self.globalMeasurementDefinitions.forEach(function (def) {
                var byteOffset = def.index * 2;
                if (byteOffset + 1 < globalDataHeaderSize) {
                    State.parsedGlobalDataStore[def.key] = Utils.getShortJS(bytes, byteOffset);
                }
            });

            // 解析导联测量值
            var perLeadDataStartOffset = globalDataHeaderSize;
            var numBinaryLeads = 12;
            var numParamsPerLead = Object.keys(self.perleadMeasPython).length;
            var expectedPerLeadDataSize = numBinaryLeads * numParamsPerLead * 4;

            if (bytes.length < perLeadDataStartOffset + expectedPerLeadDataSize) {
                console.warn("解码后的字节数据长度不足以容纳预期的导联和参数数量");
                State.parsedMatrixDataStore = [];
                return;
            }

            State.parsedMatrixDataStore = [];
            for (var originalLeadIdx = 0; originalLeadIdx < numBinaryLeads; originalLeadIdx++) {
                var rowData = [];
                for (var measIdx = 0; measIdx < numParamsPerLead; measIdx++) {
                    var baseOffsetForMeasurement = perLeadDataStartOffset + (originalLeadIdx * numParamsPerLead * 4) + (measIdx * 4);
                    var value = Utils.getShortJS(bytes, baseOffsetForMeasurement + 2);
                    rowData.push(value);
                }
                State.parsedMatrixDataStore.push(rowData);
            }

            console.log('成功解析矩阵参数数据: 共 ' + State.parsedMatrixDataStore.length + ' 个导联数据');
        } catch (error) {
            console.error("处理MeasurementMatrix内容失败:", error);
            State.parsedMatrixDataStore = [];
            State.parsedGlobalDataStore = {};
        }
    },

    /**
     * 显示Matrix参数
     */
    displayMatrixParameters: function (leadName) {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var I18n = ECGViewer.I18n;
        var self = this;

        var container = document.getElementById('matrixParametersContainer');
        if (!container) {
            console.error('Matrix parameters container not found');
            return;
        }

        container.innerHTML = '';

        // 归一化导联名称
        var normalizedLeadName = leadName;
        if (normalizedLeadName.indexOf('LEAD') === 0) {
            normalizedLeadName = normalizedLeadName.substring(4);
        }
        if (normalizedLeadName === 'AVR') normalizedLeadName = 'aVR';
        else if (normalizedLeadName === 'AVL') normalizedLeadName = 'aVL';
        else if (normalizedLeadName === 'AVF') normalizedLeadName = 'aVF';

        var leadIndex = Config.binaryDataLeadOrder.indexOf(normalizedLeadName);

        if (leadIndex === -1 || !State.parsedMatrixDataStore || !State.parsedMatrixDataStore[leadIndex]) {
            console.error('Cannot find matrix data for lead ' + leadName);
            container.innerHTML = '<p class="error-message">无法加载导联 ' + leadName + ' 的矩阵参数数据。</p>';
            return;
        }

        container.style.display = 'block';
        container.style.opacity = '1';
        container.style.visibility = 'visible';

        var leadSpecificData = State.parsedMatrixDataStore[leadIndex];
        var tablesWrapper = document.createElement('div');
        tablesWrapper.className = 'matrix-parameters-wrapper';
        container.appendChild(tablesWrapper);

        var sectionTitle = document.createElement('h2');
        sectionTitle.className = 'text-lg font-bold mb-3 text-center';
        sectionTitle.textContent = I18n.currentLanguage === 'zh' ? '导联参数详情' : 'Lead Parameter Details';
        container.insertBefore(sectionTitle, tablesWrapper);

        var matrixParamOrder = [];
        for (var key in self.perleadMeasPython) {
            matrixParamOrder[key] = self.perleadMeasPython[key];
        }

        var displayedGroupsCount = 0;

        self.parameterGroups.forEach(function (group) {
            var groupHasData = group.params.some(function (paramCode) {
                var paramOriginalIndex = matrixParamOrder.indexOf(paramCode);
                return paramOriginalIndex !== -1 && leadSpecificData[paramOriginalIndex] !== 0 && leadSpecificData[paramOriginalIndex] !== undefined;
            });

            if (!groupHasData) return;

            var groupDiv = document.createElement('div');
            groupDiv.className = 'param-group';

            // 确定波形类型和对应颜色
            var groupType = '';
            var textColor = '';
            if (group.name.indexOf('P波') >= 0 || group.name.indexOf("P'波") >= 0 || group.name === 'P波参数') {
                groupType = 'p-wave';
                textColor = '#D2691E'; // 橙褐色（与P波涂色相近）
            } else if (group.name.indexOf('QRS') >= 0 || group.name.indexOf('Q波') >= 0 || group.name.indexOf('R波') >= 0 || group.name.indexOf('S波') >= 0) {
                groupType = 'qrs-wave';
                textColor = '#006400'; // 深绿色（与QRS涂色相近）
            } else if (group.name.indexOf('T波') >= 0 || group.name.indexOf("T'波") >= 0 || group.name.indexOf('特殊T波') >= 0) {
                groupType = 't-wave';
                textColor = '#4B0082'; // 靛蓝色/紫色（与T波涂色相近）
            } else if (group.name.indexOf('ST段') >= 0 || group.name.indexOf('ST') >= 0) {
                groupType = 'st-segment';
                textColor = '#8B0000'; // 深红色
            } else if (group.name.indexOf('波形面积') >= 0 || group.name.indexOf('面积') >= 0) {
                // 波形面积汇总使用混合色（蓝色表示综合）
                groupType = 'area-summary';
                textColor = '#1E90FF'; // 道奇蓝
            }

            if (groupType) {
                groupDiv.setAttribute('data-group-type', groupType);
            }

            var groupTitle = document.createElement('h3');
            groupTitle.className = 'param-group-title';
            groupTitle.textContent = I18n.currentLanguage === 'zh' ? group.name : group.name.replace('P波', 'P-wave').replace('QRS波', 'QRS').replace('T波', 'T-wave');
            // 设置标题颜色
            if (textColor) {
                groupTitle.style.color = textColor;
            }
            groupDiv.appendChild(groupTitle);

            var table = document.createElement('table');
            table.className = 'w-full';
            var tbody = document.createElement('tbody');
            table.appendChild(tbody);

            var rowCount = 0;

            group.params.forEach(function (paramCode) {
                var paramOriginalIndex = matrixParamOrder.indexOf(paramCode);
                if (paramOriginalIndex === -1) return;

                var value = leadSpecificData[paramOriginalIndex];
                if (value === undefined || value === 0) return;

                var tr = document.createElement('tr');
                var paramCell = document.createElement('td');
                paramCell.className = 'param-name-col';
                var valueCell = document.createElement('td');
                valueCell.className = 'text-right font-bold';

                // 设置值的颜色与波形类型匹配
                if (textColor) {
                    valueCell.style.color = textColor;
                }

                var label = self.paramLabels[paramCode] || { zh: paramCode, en: paramCode };
                var displayLabel = I18n.currentLanguage === 'zh' ? label.zh : label.en;

                paramCell.innerHTML = '<span class="en-param-code-container" style="color:' + (textColor || '#0069c0') + '">' + paramCode + '<span class="tooltip-text-custom">' + label.en + '</span></span> ' + displayLabel;

                var formattedValue = value.toString();
                if (paramCode.indexOf('DUR') >= 0) {
                    formattedValue += ' ms';
                } else if (paramCode.indexOf('AMP') >= 0) {
                    formattedValue += ' µV';
                }

                valueCell.textContent = formattedValue;
                tr.appendChild(paramCell);
                tr.appendChild(valueCell);
                tbody.appendChild(tr);
                rowCount++;
            });

            if (rowCount > 0) {
                groupDiv.appendChild(table);
                tablesWrapper.appendChild(groupDiv);
                displayedGroupsCount++;
            }
        });

        if (displayedGroupsCount === 0) {
            container.innerHTML = '<p class="info-message">' + (I18n.currentLanguage === 'zh' ? '没有可用的参数数据' : 'No parameter data available') + '</p>';
        }
    }
};

// 便捷函数
function parseMatrixParameters(xmlDoc) {
    ECGViewer.MatrixParameters.parseMatrixParameters(xmlDoc);
}

function displayMatrixParameters(leadName) {
    ECGViewer.MatrixParameters.displayMatrixParameters(leadName);
}
