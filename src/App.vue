<template>
  <div>
    <button @click="PageUp" class="btn page-up"><</button>
    <button @click="PageDown" class="btn page-down">></button>
    <div class="container">
      <Current :current-id="currentId" :records="records" :record="currentRecord" @select="select" />

      <div class="content-row">
        <aside class="left">
          <Record v-if="currentRecord" :record="currentRecord" />
          <div v-else>未找到记录</div>
        </aside>

        <section class="right">
          <Label :record="currentRecord" @completed="PageDown" />
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import Record from './components/Record.vue'
import Current from './components/Current.vue'
import Label from './components/Label.vue'
const records = ref([])
const selectedIndex = ref(0)

onMounted(async () => {
  try {
    const res = await fetch('http://localhost:4000/api/records');
    if (!res.ok) throw new Error('failed to fetch records');
    const data = await res.json();
    if (Array.isArray(data)) records.value = data;
  } catch (e) {
    console.error('加载记录失败', e);
  }
})

function select(v) {
  // if v is a valid index into records, use it
  if (typeof v === 'number' && records.value[v]) {
    selectedIndex.value = v
    return
  }
  // otherwise treat v as an id and find its index
  const idx = records.value.findIndex(r => String(r.id) === String(v))
  if (idx !== -1) selectedIndex.value = idx
}
const currentRecord = computed(() => records.value[selectedIndex.value] || null)
const currentId = computed(() => currentRecord.value ? currentRecord.value.id : null)

function PageUp() {
  if (selectedIndex.value > 0) {
    selectedIndex.value -= 1
  }
}

function PageDown() {
  if (selectedIndex.value < records.value.length - 1) {
    selectedIndex.value += 1
  }
}
</script>

<style>
.container { display:flex; gap:1rem; margin-left: 2rem; margin-right: 2rem; flex-direction:column }
.content-row { display:flex; gap:1rem; }
.left { width:49%; border-right:1px solid #eee; padding-right:1rem }
.right { width:49%; border-left:1px solid #eee; padding-left:1rem }
.main { flex:1; padding-left:1rem }
#app { font-family: Avenir, Helvetica, Arial, sans-serif; padding: 1rem }
.btn { 
  position: fixed; 
  top: 50%; transform: 
  translateY(-50%); 
  background-color: white; 
  color: #42b983; 
  border: none; 
  padding: 0.5rem 1rem; 
  cursor: pointer; 
  font-size: 1.5rem; 
  border-radius: 4px; 
}
.page-up { left: 1rem; }
.page-down { right: 1rem; }
</style>
