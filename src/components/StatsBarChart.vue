<template>
  <div class="bg-white border rounded-3 p-3 p-md-4 shadow-sm">
    <h2 class="folio-serif h4 mb-1">Топ-10 статей по количеству лайков</h2>
    <p class="text-secondary small mb-3">
      Наведите курсор или перейдите клавишей Tab на полосу диаграммы, чтобы увидеть подробные показатели публикации.
    </p>
    <div ref="chartWrapper" class="stats-chart-wrapper position-relative">
      <svg
        ref="svg"
        role="group"
        aria-labelledby="stats-chart-title stats-chart-desc"
        viewBox="0 0 860 460"
        class="w-100 stats-svg"
      >
        <title id="stats-chart-title">Топ-10 статей по количеству лайков</title>
        <desc id="stats-chart-desc">
          Интерактивная горизонтальная столбчатая диаграмма с количеством лайков, рейтингом, просмотрами и комментариями по десяти публикациям.
        </desc>
      </svg>

      <div
        v-if="activeItem"
        class="stats-tooltip shadow"
        role="status"
        aria-live="polite"
        :style="{ left: `${tooltipX}px`, top: `${tooltipY}px` }"
      >
        <div class="fw-semibold mb-1">{{ activeItem.title }}</div>
        <div class="stats-tooltip-row">Автор: {{ activeItem.author }}</div>
        <div class="stats-tooltip-row">Лайки: {{ activeItem.likes }}</div>
        <div class="stats-tooltip-row">Рейтинг: {{ activeItem.rating }}</div>
        <div class="stats-tooltip-row">Просмотры: {{ activeItem.views }}</div>
        <div class="stats-tooltip-row">Комментарии: {{ activeItem.commentsCount ?? 0 }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import * as d3 from "d3";

function truncateLabel(text, maxLen = 30) {
  if (!text) return "";
  return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
}

export default {
  name: "StatsBarChart",
  props: {
    items: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      activeItem: null,
      tooltipX: 0,
      tooltipY: 0,
    };
  },
  watch: {
    items: {
      handler() {
        this.renderChart();
      },
      deep: true,
    },
  },
  mounted() {
    this.renderChart();
  },
  methods: {
    showTooltipForBar(item, barElement) {
      const wrapper = this.$refs.chartWrapper;
      if (!wrapper || !barElement) return;
      const wrapperRect = wrapper.getBoundingClientRect();
      const barRect = barElement.getBoundingClientRect();

      const rawX = barRect.right - wrapperRect.left + 12;
      const clampedX = Math.min(Math.max(rawX, 16), Math.max(wrapperRect.width - 270, 16));
      const rawY = barRect.top - wrapperRect.top - 8;
      const clampedY = Math.max(rawY, 8);

      this.activeItem = item;
      this.tooltipX = clampedX;
      this.tooltipY = clampedY;
    },
    hideTooltip() {
      this.activeItem = null;
    },
    renderChart() {
      const svgEl = this.$refs.svg;
      if (!svgEl) return;

      const svg = d3.select(svgEl);
      svg.selectAll("g.chart-root").remove();

      const data = Array.isArray(this.items) ? this.items : [];
      if (!data.length) return;

      const width = 860;
      const height = 460;
      const margin = { top: 20, right: 60, bottom: 54, left: 260 };
      const innerWidth = width - margin.left - margin.right;
      const innerHeight = height - margin.top - margin.bottom;

      const root = svg
        .append("g")
        .attr("class", "chart-root")
        .attr("transform", `translate(${margin.left},${margin.top})`);

      const maxLikes = d3.max(data, (d) => Number(d.likes) || 0) || 10;

      const x = d3
        .scaleLinear()
        .domain([0, Math.ceil(maxLikes * 1.12)])
        .nice()
        .range([0, innerWidth]);

      const y = d3
        .scaleBand()
        .domain(data.map((d) => String(d._id || d.title)))
        .range([0, innerHeight])
        .padding(0.24);

      // Vertical gridlines
      root
        .append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(
          d3
            .axisBottom(x)
            .ticks(6)
            .tickSize(-innerHeight)
            .tickFormat("")
        )
        .call((g) => g.select(".domain").remove())
        .call((g) => g.selectAll(".tick line").attr("stroke", "#e7e5e4"));

      // X axis
      root
        .append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(d3.axisBottom(x).ticks(6))
        .call((g) => g.selectAll("text").attr("fill", "#44403c").attr("font-size", "12px"))
        .call((g) => g.selectAll("path, line").attr("stroke", "#78716c"));

      // X axis label
      root
        .append("text")
        .attr("x", innerWidth / 2)
        .attr("y", innerHeight + 42)
        .attr("text-anchor", "middle")
        .attr("fill", "#1c1917")
        .attr("font-size", "13px")
        .attr("font-weight", "600")
        .text("Количество лайков");

      // Y axis
      const titleMap = new Map(
        data.map((d) => [String(d._id || d.title), truncateLabel(d.title, 31)])
      );

      root
        .append("g")
        .call(
          d3.axisLeft(y).tickFormat((key) => titleMap.get(key) || key)
        )
        .call((g) => g.selectAll("text").attr("fill", "#1c1917").attr("font-size", "12px"))
        .call((g) => g.selectAll("path, line").attr("stroke", "#78716c"));

      // Y axis label
      root
        .append("text")
        .attr("x", -10)
        .attr("y", -6)
        .attr("text-anchor", "end")
        .attr("fill", "#44403c")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .text("Статья");

      const self = this;

      // Bars
      root
        .selectAll("rect.stats-bar")
        .data(data, (d) => String(d._id || d.title))
        .join("rect")
        .attr("class", "stats-bar")
        .attr("x", 0)
        .attr("y", (d) => y(String(d._id || d.title)))
        .attr("width", (d) => Math.max(4, x(Number(d.likes) || 0)))
        .attr("height", y.bandwidth())
        .attr("rx", 4)
        .attr("fill", "#0f3d3a")
        .attr("tabindex", "0")
        .attr("role", "button")
        .attr(
          "aria-label",
          (d) =>
            `${d.title}, автор ${d.author}: ${d.likes} лайков, рейтинг ${d.rating}, ${d.views} просмотров`
        )
        .on("mouseenter", function (_event, d) {
          d3.select(this).attr("fill", "#9a3412");
          self.showTooltipForBar(d, this);
        })
        .on("mousemove", function (_event, d) {
          self.showTooltipForBar(d, this);
        })
        .on("mouseleave", function () {
          d3.select(this).attr("fill", "#0f3d3a");
          self.hideTooltip();
        })
        .on("focus", function (_event, d) {
          d3.select(this).attr("fill", "#9a3412");
          self.showTooltipForBar(d, this);
        })
        .on("blur", function () {
          d3.select(this).attr("fill", "#0f3d3a");
          self.hideTooltip();
        });

      // Value labels
      root
        .selectAll("text.stats-val")
        .data(data, (d) => String(d._id || d.title))
        .join("text")
        .attr("class", "stats-val")
        .attr("x", (d) => x(Number(d.likes) || 0) + 8)
        .attr("y", (d) => (y(String(d._id || d.title)) || 0) + y.bandwidth() / 2)
        .attr("dy", "0.35em")
        .attr("fill", "#1c1917")
        .attr("font-size", "12px")
        .attr("font-weight", "600")
        .text((d) => d.likes);
    },
  },
};
</script>

<style scoped>
.stats-chart-wrapper {
  min-height: 300px;
}

.stats-svg {
  display: block;
  height: auto;
  overflow: visible;
}

:deep(.stats-bar) {
  cursor: pointer;
  transition: fill 0.15s ease;
}

:deep(.stats-bar:focus-visible) {
  outline: 3px solid #0f766e;
  outline-offset: 2px;
}

.stats-tooltip {
  position: absolute;
  pointer-events: none;
  z-index: 20;
  min-width: 220px;
  max-width: 280px;
  padding: 0.65rem 0.85rem;
  border-radius: 0.5rem;
  background-color: #1c1917;
  color: #ffffff;
  font-size: 0.82rem;
  line-height: 1.4;
}

.stats-tooltip-row {
  color: #e7e5e4;
}
</style>
