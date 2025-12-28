/**
 * ECGViewer - ECG比例尺模块
 * Y轴范围计算和波形缩放
 */

window.ECGViewer = window.ECGViewer || {};

ECGViewer.Scale = {
    /**
     * 计算所有12导联共享的全局Y轴范围
     * @param {Object} leadDataObj - 包含所有导联数据的对象
     */
    calculateGlobalYAxisRange: function (leadDataObj) {
        var State = ECGViewer.State;

        var maxPositiveAmplitude = 1500;
        var maxNegativeAmplitude = -1500;

        if (Object.keys(leadDataObj).length > 0) {
            maxPositiveAmplitude = 0;
            maxNegativeAmplitude = 0;

            for (var leadID in leadDataObj) {
                var samples = leadDataObj[leadID];
                if (!samples || samples.length === 0) continue;

                for (var i = 0; i < samples.length; i++) {
                    var sample = samples[i];
                    if (sample > maxPositiveAmplitude) {
                        maxPositiveAmplitude = sample;
                    } else if (sample < maxNegativeAmplitude) {
                        maxNegativeAmplitude = sample;
                    }
                }
            }

            if (maxPositiveAmplitude < 500) maxPositiveAmplitude = 500;
            if (maxNegativeAmplitude > -500) maxNegativeAmplitude = -500;
        }

        State.globalYAxisMax = Math.ceil((maxPositiveAmplitude + 100) / 100) * 100;
        State.globalYAxisMin = Math.floor((maxNegativeAmplitude - 100) / 100) * 100;

        console.log('计算全局Y轴范围: yMin=' + State.globalYAxisMin + 'μV, yMax=' + State.globalYAxisMax + 'μV');
        console.log('最大正向振幅: ' + maxPositiveAmplitude + 'μV, 最大负向振幅: ' + maxNegativeAmplitude + 'μV');

        return { yMin: State.globalYAxisMin, yMax: State.globalYAxisMax };
    },

    /**
     * 计算心电图数据的Y轴范围
     * 使用全局设置的Y轴范围
     * @param {number[]} samples - 心电图样本数据数组（不再使用）
     * @param {boolean} forceStandardRange - 是否强制使用标准范围（不再使用）
     * @returns {{yMin: number, yMax: number}}
     */
    calculateYAxisRange: function (samples, forceStandardRange) {
        var State = ECGViewer.State;
        return { yMin: State.globalYAxisMin, yMax: State.globalYAxisMax };
    },

    /**
     * 按照标准心电图比例尺处理ECG数据
     * @param {number[]} samples - 原始心电图样本数据(µV)
     * @param {string} leadID - 导联ID
     * @returns {{scaledSamples: number[], scaleFactor: number}}
     */
    scaleECGData: function (samples, leadID) {
        var amplitudeScaleEl = document.querySelector('input[name="amplitudeScale"]:checked');
        var amplitudeScale = amplitudeScaleEl ? amplitudeScaleEl.value : 'standard';
        var scaleFactor = (amplitudeScale === 'compact') ? 0.5 : 1.0;
        var scaledSamples = samples ? samples.map(function (v) { return v * scaleFactor; }) : [];
        return { scaledSamples: scaledSamples, scaleFactor: scaleFactor };
    }
};

// 便捷函数
function calculateYAxisRange(samples, forceStandardRange) {
    return ECGViewer.Scale.calculateYAxisRange(samples, forceStandardRange);
}

function scaleECGData(samples, leadID) {
    return ECGViewer.Scale.scaleECGData(samples, leadID);
}

function calculateGlobalYAxisRange(leadDataObj) {
    return ECGViewer.Scale.calculateGlobalYAxisRange(leadDataObj);
}
