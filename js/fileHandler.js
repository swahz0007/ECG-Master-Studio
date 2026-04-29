/**
 * ECGViewer - 文件处理模块
 * 处理文件上传和随机选择
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.FileHandler = {
    /**
     * 处理多个文件
     */
    processFiles: function (files, index) {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;
        var self = this;

        if (index === undefined) index = 0;

        if (index >= files.length) {
            ECGViewer.Utils.showLoader(false);
            this.updateFileNameDisplay();
            if (State.loadedXmlFiles.length > 0 && State.currentFileIndex === -1) {
                this.loadRandomFile();
            }
            return;
        }

        var file = files[index];
        if (!file.name.toLowerCase().endsWith('.xml')) {
            self.processFiles(files, index + 1);
            return;
        }

        var reader = new FileReader();
        reader.onload = function (e) {
            State.loadedXmlFiles.push({
                name: file.name,
                content: e.target.result
            });
            State.unshownXmlFiles.push(State.loadedXmlFiles.length - 1);
            self.processFiles(files, index + 1);
        };
        reader.onerror = function () {
            console.error('Error reading file:', file.name);
            self.processFiles(files, index + 1);
        };
        reader.readAsText(file);
    },

    /**
     * 随机加载文件
     */
    loadRandomFile: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;
        var Utils = ECGViewer.Utils;

        if (State.loadedXmlFiles.length === 0) return;

        // 如果未显示列表空了，重新填充（所有文件都已显示过一轮）
        if (State.unshownXmlFiles.length === 0) {
            for (var i = 0; i < State.loadedXmlFiles.length; i++) {
                State.unshownXmlFiles.push(i);
            }
        }

        // 随机选择一个未显示的文件
        var randomIdx = Math.floor(Math.random() * State.unshownXmlFiles.length);
        var fileIndex = State.unshownXmlFiles[randomIdx];

        // 从未显示列表中移除
        State.unshownXmlFiles.splice(randomIdx, 1);

        State.currentFileIndex = fileIndex;

        // 清理旧数据
        this.clearCurrentData();

        Utils.showLoader(true);
        Utils.hideMessage('errorMessage');
        Utils.hideMessage('infoMessage');

        var xmlContent = State.loadedXmlFiles[fileIndex].content;
        ECGViewer.XMLParser.parseAndPrepareECG(xmlContent);

        this.updateFileNameDisplay();
    },

    /**
     * 清理当前数据
     */
    clearCurrentData: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;

        ECGViewer.Animation.stopAnimation();

        // 销毁现有图表
        for (var leadId in State.chartInstances) {
            if (State.chartInstances[leadId]) State.chartInstances[leadId].destroy();
        }
        State.chartInstances = {};

        for (var medianLead in State.medianChartInstances) {
            if (State.medianChartInstances[medianLead]) State.medianChartInstances[medianLead].destroy();
        }
        State.medianChartInstances = {};

        // 重置数据
        State.fullLeadData = {};
        State.medianLeadData = {};
        State.patientInfo = {};
        State.ecgMeasurements = {};
        State.medianIntervalData = {};
        State.medianAmplitudeData = {};
        State.availableLeads = [];
        State.maxDataLength = 0;
        State.sokolowV1S_uV = null;
        State.sokolowV5R_uV = null;
        State.parsedMatrixDataStore = [];
        State.parsedGlobalDataStore = {};

        // 清理UI
        Elements.rhythmGridContainer.innerHTML = '';
        Elements.medianGridContainer.innerHTML = '';
        Elements.ecgInfoContainer.innerHTML = '';
        Elements.ecgInfoContainer.classList.add('hidden');

        var matrixParamDiv = document.getElementById('matrixParametersContainer');
        if (matrixParamDiv) {
            matrixParamDiv.style.display = 'none';
            matrixParamDiv.innerHTML = '';
        }
    },

    /**
     * 更新文件名显示
     */
    updateFileNameDisplay: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;
        var I18n = ECGViewer.I18n;
        var randomSelectButton = Elements.randomSelectButton;
        var competitionDemoButton = Elements.competitionDemoButton;

        if (randomSelectButton) {
            randomSelectButton.disabled = State.loadedXmlFiles.length === 0;
        }
        if (competitionDemoButton) {
            competitionDemoButton.disabled = State.loadedXmlFiles.length === 0;
        }

        var displaySpan = Elements.fileNameDisplay;
        if (!displaySpan) return;

        // 修改：使用 State 中的模式状态，而不是查找 DOM 元素（因为现在面板是动态创建的）
        var isDevMode = State.devMode;

        if (State.loadedXmlFiles.length === 0) {
            displaySpan.textContent = I18n.translate('noFileSelected');
            displaySpan.title = '';
            displaySpan.style.display = 'block';
        } else if (State.currentFileIndex >= 0 && State.currentFileIndex < State.loadedXmlFiles.length) {
            var currentFile = State.loadedXmlFiles[State.currentFileIndex];
            if (isDevMode) {
                displaySpan.textContent = I18n.translate('fileSelectedPrefix') + currentFile.name;
                displaySpan.title = currentFile.name;
                displaySpan.style.display = 'block';
            } else {
                displaySpan.textContent = I18n.translate('fileLoadedGeneric') + ' (' + (State.currentFileIndex + 1) + '/' + State.loadedXmlFiles.length + ')';
                displaySpan.title = I18n.translate('examModeDescription');
                displaySpan.style.display = 'block';
            }
        } else if (State.loadedXmlFiles.length > 0) {
            displaySpan.textContent = I18n.translate('filesLoadedGeneric') + ' (' + State.loadedXmlFiles.length + ')';
            displaySpan.title = '';
            displaySpan.style.display = 'block';
        }
    }
};

// 便捷函数
function processFiles(files, index) {
    ECGViewer.FileHandler.processFiles(files, index);
}

function loadRandomFile() {
    ECGViewer.FileHandler.loadRandomFile();
}

function updateFileNameDisplay() {
    ECGViewer.FileHandler.updateFileNameDisplay();
}
