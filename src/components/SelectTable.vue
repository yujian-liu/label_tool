<template>
  <div class="select-table">
    <div class="grid" :style="{ gridTemplateColumns: `repeat(${cols}, 1fr)` }">
      <div
        v-for="(item, idx) in pageItems"
        :key="item && item.id ? item.id : idx"
        :class="['cell', cellClass(item)]"
        @click="$emit('select', item && item.id !== undefined ? item.id - 1 : (page-1)*pageSize + idx - 1)"
      >
        {{ item.id }}
      </div>
    </div>

    <div class="pager">
      <button @click="prevPage" :disabled="page===1">上一页</button>
      <span>第 {{ page }} 页 / 共 {{ totalPages }} 页</span>
      <button @click="nextPage" :disabled="page===totalPages">下一页</button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SelectTable',
  props: {
    records: {
      type: Array,
      default: () => []
    },
    // current displayed record id (optional)
    currentId: {
      type: [String, Number],
      default: null
    },
    rows: {
      type: Number,
      default: 5
    },
    cols: {
      type: Number,
      default: 10
    }
  },
  data() {
    return {
      page: 1
    }
  },
  computed: {
    pageSize() {
      return this.rows * this.cols
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.records.length / this.pageSize))
    },
    pageItems() {
      console.log(this.records)
      const start = (this.page - 1) * this.pageSize
      return this.records.slice(start, start + this.pageSize)
    },
    annotatedSet() {
      const s = new Set();
      (this.records || []).forEach(r => { if (r && r.labeled) s.add(r.id) })
      return s
    }
  },
  methods: {
    cellClass(item) {
      if (this.currentId !== null && String(item.id) === String(this.currentId)) return 'current'
      if (this.annotatedSet.has(item.id)) return 'annotated'
      return 'unannotated'
    },
    nextPage() {
      if (this.page < this.totalPages) this.page += 1
    },
    prevPage() {
      if (this.page > 1) this.page -= 1
    }
    ,
    setPageToCurrent() {
      if (this.currentId === null || !this.records || !this.records.length) return
      const idx = this.records.findIndex(r => String(r && r.id) === String(this.currentId))
      if (idx >= 0) {
        const p = Math.floor(idx / this.pageSize) + 1
        this.page = Math.min(Math.max(1, p), this.totalPages)
      }
    }
  },
  mounted() {
    this.setPageToCurrent()
  },
  watch: {
    records() {
      if (this.page > this.totalPages) this.page = this.totalPages
      this.setPageToCurrent()
    },
    currentId() {
      this.setPageToCurrent()
    }
  }
}
</script>

<style scoped>
.select-table {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.grid {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 8px;
  width: 100%;
  max-width: 800px;
}
.cell {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  text-align: center;
  line-height: 50px;
  cursor: pointer;
  user-select: none;
}
.cell.unannotated {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #e0e0e0;
}
.cell.annotated {
  background: #dff7df;
  color: #1a7f2e;
  border: 1px solid #bde6b8;
}
.cell.current {
  background: #fff3d6;
  color: #a46a00;
  border: 1px solid #ffb84d;
}
.pager {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.pager button[disabled] {
  opacity: 0.4;
  cursor: not-allowed;
}

/* responsive: adjust grid columns according to prop values */
@media (max-width: 600px) {
  .grid { grid-template-columns: repeat(5, 1fr); }
}
</style>
