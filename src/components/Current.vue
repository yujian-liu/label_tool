<template>
  <div class="current">
    <strong>当前记录 ID:</strong>
    <span v-if="currentId !== null">{{ currentId }}</span>
    <span v-else>无</span>
    <span v-if="record &&record.labeled" style="margin-left: 20px; color:green">已标记</span>
    <span v-else style="margin-left: 20px; color:red">未标记</span>
    <button id="change" @click="open" style="margin-left: 20px;">切换</button>

    <div v-if="show" class="overlay">
      <div class="modal">
        <button class="close" @click="close">X</button>
        <SelectTable :records="records" :current-id="currentId" @select="onSelect" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, toRefs } from 'vue'
import SelectTable from './SelectTable.vue'

const props = defineProps({
  currentId: { type: [Number, String], default: null },
  records: { type: Array, default: () => [] },
  record: { type: Object, default: null }
})
const emit = defineEmits(['select'])

const show = ref(false)
function open() { show.value = true;}
function close() { show.value = false;}
function onSelect(index) { emit('select', index); close() }
</script>

<style scoped>
.current { margin-bottom: 1rem }
.overlay {
  position: fixed;
  left: 0; right: 0; top: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal {
  background: white;
  padding: 1rem;
  border-radius: 8px;
  max-width: 90vw;
  max-height: 80vh;
  overflow: auto;
}
.close { 
  float: right; 
  margin-bottom: 8px;
  background: transparent; 
  border: none; 
  cursor: pointer;
}
</style>
