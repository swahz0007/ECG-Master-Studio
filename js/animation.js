/**
 * ECGViewer - 动画系统模块
 * 心电图动画控制
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.Animation = {
    /**
     * 停止动画
     */
    stopAnimation: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;

        State.isAnimationRunning = false;
        State.isAnimationPaused = false;
        if (State.animationFrameId) {
            cancelAnimationFrame(State.animationFrameId);
            State.animationFrameId = null;
        }

        State.lastFrameTime = 0;

        var hasRhythmData = Object.keys(State.fullLeadData).length > 0;
        var hasMedianData = Object.keys(State.medianLeadData).length > 0;
        var hasAnyRhythmLeadsSelected = hasRhythmData && document.querySelectorAll('input[name="selectedLeads"]:checked').length > 0;

        Elements.startPauseButton.textContent = translate('startAnimation');
        Elements.stopButton.disabled = true;
        Elements.fileInputElement.disabled = false;

        if (!State.isMedianViewActive) {
            Elements.startPauseButton.disabled = !hasAnyRhythmLeadsSelected;
            Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = !hasRhythmData; });
        } else {
            Elements.startPauseButton.disabled = true;
            Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = true; });
        }

        Elements.toggleMedianViewButton.disabled = State.isMedianViewActive ? !hasRhythmData : !hasMedianData;
        if (!hasRhythmData && !hasMedianData) Elements.toggleMedianViewButton.disabled = true;

        if (!State.isMedianViewActive && hasRhythmData) {
            for (var leadID in State.chartInstances) {
                if (State.chartInstances[leadID] && State.staticChartData[leadID]) {
                    if (State.chartInstances[leadID].data.datasets[0].loopMarker !== undefined) {
                        delete State.chartInstances[leadID].data.datasets[0].loopMarker;
                    }
                    State.chartInstances[leadID].data.datasets[0].data = State.staticChartData[leadID].slice();
                    State.chartInstances[leadID].update('none');
                }
            }
        }
        State.currentDataIndex = 0;
        State.chartWriteIndex = 0;
    },

    /**
     * 开始或暂停动画
     */
    startOrPauseAnimation: function () {
        var State = ECGViewer.State;
        var Elements = ECGViewer.Elements;
        var self = this;

        if (State.isMedianViewActive) {
            ECGViewer.Utils.showMessage('infoMessage', 'infoSwitchToRhythmForAnimation', true, true);
            return;
        }
        if (Object.keys(State.chartInstances).length === 0) {
            ECGViewer.Utils.showMessage('infoMessage', 'infoSelectLeadsFirst', true, true);
            return;
        }
        if (State.maxDataLength === 0) {
            ECGViewer.Utils.showMessage('infoMessage', 'infoNoValidWaveformForAnimation', true, true);
            return;
        }

        var hasMedianData = Object.keys(State.medianLeadData).length > 0;

        if (State.isAnimationRunning) {
            // 暂停
            State.isAnimationPaused = true;
            State.isAnimationRunning = false;
            if (State.animationFrameId) cancelAnimationFrame(State.animationFrameId);
            Elements.startPauseButton.textContent = translate('resumeAnimation');
            Elements.stopButton.disabled = false;
            Elements.fileInputElement.disabled = true;
            Elements.toggleMedianViewButton.disabled = !hasMedianData;
            Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = true; });
        } else {
            if (State.isAnimationPaused) {
                // 继续
                State.isAnimationPaused = false;
                State.isAnimationRunning = true;
                Elements.startPauseButton.textContent = translate('pauseAnimation');
            } else {
                // 开始新动画
                State.isAnimationRunning = true;
                State.isAnimationPaused = false;
                Elements.startPauseButton.textContent = translate('pauseAnimation');
                Elements.stopButton.disabled = false;
                Elements.fileInputElement.disabled = true;
                Elements.toggleMedianViewButton.disabled = true;
                Elements.directionRadioButtons.forEach(function (radio) { radio.disabled = true; });
                ECGViewer.Utils.hideMessage('infoMessage');

                State.currentDataIndex = 0;
                State.chartWriteIndex = 0;
                for (var leadID in State.chartInstances) {
                    var chart = State.chartInstances[leadID];
                    if (chart && chart.data.datasets[0] && State.initialChartData[leadID]) {
                        chart.data.datasets[0].data = State.initialChartData[leadID].slice();
                        chart.options.scales.x.min = 0;
                        chart.options.scales.x.max = ECGViewer.Config.displayWindowSeconds;
                        chart.update('none');
                    }
                }
            }

            State.lastFrameTime = 0;
            var directionEl = document.querySelector('input[name="animationDirection"]:checked');
            State.animationDirection = directionEl ? directionEl.value : 'rtl';
            State.animationFrameId = requestAnimationFrame(function (ts) { self.animationLoop(ts); });
        }
    },

    /**
     * 动画循环
     */
    animationLoop: function (timestamp) {
        var State = ECGViewer.State;
        var Config = ECGViewer.Config;
        var self = this;

        if (!State.isAnimationRunning || State.isAnimationPaused) {
            if (State.animationFrameId) cancelAnimationFrame(State.animationFrameId);
            State.animationFrameId = null;
            return;
        }

        if (!State.lastFrameTime) {
            State.lastFrameTime = timestamp;
            State.pointsProcessedPerSecond = State.maxDataLength / Config.targetAnimationDurationSeconds;
        }

        var deltaTime = (timestamp - State.lastFrameTime) / 1000;
        State.lastFrameTime = timestamp;

        var pointsToProcessThisFrame = Math.ceil(State.pointsProcessedPerSecond * deltaTime);
        var actualPointsToProcess = Math.max(1, pointsToProcessThisFrame);

        var newDataPoints = {};
        var cycleCompleted = false;

        if (State.maxDataLength > 0 && (State.currentDataIndex + actualPointsToProcess >= State.maxDataLength)) {
            cycleCompleted = true;
        }

        for (var i = 0; i < actualPointsToProcess; i++) {
            var dataIdx = State.maxDataLength > 0 ? (State.currentDataIndex + i) % State.maxDataLength : 0;
            for (var leadID in State.chartInstances) {
                if (!newDataPoints[leadID]) newDataPoints[leadID] = [];
                var val = State.fullLeadData[leadID] ? State.fullLeadData[leadID][dataIdx] : null;
                newDataPoints[leadID].push(val !== undefined ? val : null);
            }
        }

        for (var lid in State.chartInstances) {
            var chart = State.chartInstances[lid];
            var leadNewData = newDataPoints[lid] || new Array(actualPointsToProcess).fill(null);
            var originalData = leadNewData.slice();

            if (chart && chart.data.datasets[0]) {
                var chartData = chart.data.datasets[0].data;

                if (State.animationDirection === 'ltr') {
                    chartData.splice(0, actualPointsToProcess);

                    if (cycleCompleted) {
                        var cycleStartIndex = chartData.length;
                        chart.data.datasets[0].loopMarker = cycleStartIndex;
                    }

                    for (var k = 0; k < actualPointsToProcess; k++) {
                        chartData.push(originalData[k]);
                    }

                    while (chartData.length < State.displayPoints) {
                        chartData.unshift(null);
                    }

                    if (chart.data.datasets[0].loopMarker !== undefined) {
                        if (chart.data.datasets[0].loopMarker < 0) {
                            delete chart.data.datasets[0].loopMarker;
                        } else {
                            chart.data.datasets[0].loopMarker -= actualPointsToProcess;
                        }
                    }
                } else {
                    if (cycleCompleted) {
                        for (var ci = 0; ci < chartData.length; ci++) {
                            chartData[ci] = null;
                        }
                        State.chartWriteIndex = 0;
                        chart.update('none');
                        State.lastFrameTime = 0;

                        setTimeout(function () {
                            requestAnimationFrame(function (ts) { self.animationLoop(ts); });
                        }, 500);
                        continue;
                    }

                    for (var mi = 0; mi < actualPointsToProcess; mi++) {
                        var targetChartIndex = (State.chartWriteIndex + mi) % State.displayPoints;
                        chartData[targetChartIndex] = originalData[mi];
                    }

                    var eraseStartIdx = (State.chartWriteIndex + actualPointsToProcess) % State.displayPoints;
                    for (var ei = 0; ei < actualPointsToProcess * 2; ei++) {
                        chartData[(eraseStartIdx + ei) % State.displayPoints] = null;
                    }
                }

                chart.update('none');
            }
        }

        if (cycleCompleted) {
            if (State.animationDirection === 'rtl') {
                State.currentDataIndex = 0;
            } else {
                State.currentDataIndex = 0;
            }
        } else {
            State.currentDataIndex = (State.currentDataIndex + actualPointsToProcess) % State.maxDataLength;
        }

        if (State.animationDirection === 'rtl' && !cycleCompleted) {
            State.chartWriteIndex = (State.chartWriteIndex + actualPointsToProcess) % State.displayPoints;
        }

        if (!(cycleCompleted && State.animationDirection === 'rtl')) {
            State.animationFrameId = requestAnimationFrame(function (ts) { self.animationLoop(ts); });
        }
    }
};

// 便捷函数
function stopAnimation() {
    ECGViewer.Animation.stopAnimation();
}

function startOrPauseAnimation() {
    ECGViewer.Animation.startOrPauseAnimation();
}
