/**
 * ECGViewer - 视图控制器模块
 * 节律/中值视图切换
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.ViewController = {
    /**
     * 切换中值/节律视图
     */
    toggleMedianView: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;

        // 清理tooltip
        var oldTooltip = document.getElementById('ecg-detailed-tooltip');
        if (oldTooltip) {
            document.body.removeChild(oldTooltip);
        }

        var hasRhythmData = Object.keys(State.fullLeadData).length > 0;
        var hasMedianData = Object.keys(State.medianLeadData).length > 0;

        if (!hasRhythmData && !hasMedianData) {
            ECGViewer.Utils.showMessage('infoMessage', 'infoNoDataToSwitchView', true, true);
            return;
        }

        State.isMedianViewActive = !State.isMedianViewActive;
        State.isDetailedViewMode = false;
        State.currentDetailedLead = null;
        if (Elements.medianDetailedTooltip) Elements.medianDetailedTooltip.classList.add('hidden');
        Elements.colorPresetTabsDiv.classList.add('hidden');

        var matrixParamDiv = document.getElementById('matrixParametersContainer');
        if (matrixParamDiv) {
            matrixParamDiv.style.display = 'none';
            matrixParamDiv.innerHTML = '';
        }

        var fileInputLabel = document.querySelector('label[for="fileInput"]');
        var randomSelectButton = Elements.randomSelectButton;
        var competitionDemoButton = Elements.competitionDemoButton;

        if (State.isMedianViewActive) {
            if (!hasMedianData) {
                State.isMedianViewActive = false;
                ECGViewer.Utils.showMessage('infoMessage', 'infoNoMedianData', true, true);
                return;
            }
            ECGViewer.Animation.stopAnimation();
            Elements.rhythmGridContainer.classList.add('hidden');
            Elements.rhythmGridContainer.style.display = 'none';
            Elements.medianGridContainer.classList.remove('hidden');
            Elements.medianGridContainer.style.display = 'grid';

            Elements.rhythmControlsDiv.classList.add('hidden');
            Elements.leadSelectionDiv.classList.add('hidden');

            if (fileInputLabel) fileInputLabel.style.display = 'none';
            if (randomSelectButton) randomSelectButton.style.display = 'none';
            if (competitionDemoButton) competitionDemoButton.style.display = 'none';

            ECGViewer.MedianCharts.addMedianLeadSelectionControls();
            ECGViewer.MedianCharts.initializeMedianCharts();
            Elements.toggleMedianViewButton.textContent = ECGViewer.I18n.translate('toggleMedianECG_rhythm');
            Elements.toggleMedianViewButton.disabled = !hasRhythmData;
        } else {
            if (!hasRhythmData) {
                State.isMedianViewActive = true;
                ECGViewer.Utils.showMessage('infoMessage', 'infoNoRhythmData', true, true);
                return;
            }
            Elements.medianGridContainer.classList.add('hidden');
            Elements.medianGridContainer.style.display = 'none';
            Elements.rhythmGridContainer.classList.remove('hidden');
            Elements.rhythmGridContainer.style.removeProperty('display');

            var medianControlsContainer = document.getElementById('median-controls-container');
            if (medianControlsContainer) medianControlsContainer.remove();

            Elements.rhythmControlsDiv.classList.remove('hidden');
            Elements.leadSelectionDiv.classList.toggle('hidden', !hasRhythmData);

            if (fileInputLabel) fileInputLabel.style.display = '';
            if (randomSelectButton) randomSelectButton.style.display = '';
            if (competitionDemoButton) competitionDemoButton.style.display = '';

            var anyLeadSelected = hasRhythmData && document.querySelectorAll('input[name="selectedLeads"]:checked').length > 0;
            Elements.startPauseButton.disabled = !anyLeadSelected;
            Elements.startPauseButton.textContent = ECGViewer.I18n.translate('startAnimation');
            State.isAnimationPaused = false;
            Elements.stopButton.disabled = true;
            Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = !hasRhythmData; });

            Elements.toggleMedianViewButton.textContent = ECGViewer.I18n.translate('toggleMedianECG_median');
            Elements.toggleMedianViewButton.disabled = !hasMedianData;

            if (hasRhythmData) ECGViewer.Charts.handleUpdateDisplay();
        }
    },

    /**
     * XML加载完成后的处理
     */
    handleXMLFileLoad: function () {
        var container = document.querySelector('.container');
        container.classList.remove('no-xml-loaded');
    },

    /**
     * 清除XML数据时的处理
     */
    clearXMLData: function () {
        var container = document.querySelector('.container');
        container.classList.add('no-xml-loaded');
    }
};

// 便捷函数
function toggleMedianView() {
    ECGViewer.ViewController.toggleMedianView();
}

function handleXMLFileLoad() {
    ECGViewer.ViewController.handleXMLFileLoad();
}

function clearXMLData() {
    ECGViewer.ViewController.clearXMLData();
}
