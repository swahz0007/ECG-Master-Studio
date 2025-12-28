/**
 * ECGViewer - 循环标记箭头插件
 * Chart.js自定义插件：动画循环点标记
 */

window.ECGViewer = window.ECGViewer || {};
ECGViewer.Plugins = ECGViewer.Plugins || {};

ECGViewer.Plugins.ecgLoopMarkerPlugin = {
    id: 'ecgLoopMarker',
    afterDatasetsDraw: function (chart, args, options) {
        var ctx = chart.ctx;
        var dataset = chart.data.datasets[0];

        if (!dataset || dataset.loopMarker === undefined) return;

        var markerIndex = dataset.loopMarker;
        if (markerIndex < 0 || markerIndex >= dataset.data.length) return;

        var chartArea = chart.chartArea;
        var xScale = chart.scales.x;

        var dataLength = dataset.data.length;
        var timeRange = xScale.max - xScale.min;
        var timePosition = xScale.min + (markerIndex / dataLength) * timeRange;

        var x = xScale.getPixelForValue(timePosition);
        var y = chartArea.top + 15;

        ctx.save();

        ctx.fillStyle = '#FF0000';
        ctx.strokeStyle = '#FF0000';
        ctx.lineWidth = 2;

        var arrowHeight = 25;
        var headSize = 8;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + arrowHeight);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x, y + arrowHeight);
        ctx.lineTo(x - headSize, y + arrowHeight - headSize);
        ctx.lineTo(x + headSize, y + arrowHeight - headSize);
        ctx.closePath();
        ctx.fill();

        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(translate('loopPoint'), x, y - 5);

        ctx.restore();
    }
};

// 注册插件
if (typeof Chart !== 'undefined') {
    Chart.register(ECGViewer.Plugins.ecgLoopMarkerPlugin);
}
