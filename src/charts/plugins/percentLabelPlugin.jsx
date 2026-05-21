// src/charts/plugins/percentLabelPlugin.js

/**
 * Shared percent label plugin
 * Works with:
 * - Single bar charts (DLP, Billing)
 * - Grouped bar charts (BLP)
 * - Mixed charts (bar + line)
 */
export const percentLabelPlugin = {
    id: "percentLabelPlugin",
  
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
  
      chart.data.datasets.forEach((dataset, datasetIndex) => {
        const meta = chart.getDatasetMeta(datasetIndex);
  
        // Draw ONLY for bar elements
        if (!meta || meta.type !== "bar") return;
  
        meta.data.forEach((bar, index) => {
          const value = Number(dataset.data[index]);
  
          // Skip invalid / zero values
          if (!Number.isFinite(value) || value === 0) return;
  
          ctx.save();
          ctx.translate(bar.x, (bar.y + bar.base) / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "800 13px Inter, system-ui";
          ctx.fillStyle = "#ffffff";
          ctx.shadowColor = "rgba(0, 240, 255, 0.3)";
          ctx.shadowBlur = 8;
          ctx.fillText(`${value.toFixed(2)}%`, 0, 0);
          ctx.restore();
        });
      });
    },
  };
  