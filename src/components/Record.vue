<template>
  <section class="record">
    <h2>{{ record.title }}</h2>
    <span><strong>Type:</strong> {{ record.type }}</span>
    <span style="margin-left: 10%;"><strong>Model:</strong> {{ record.model }}</span>
    <span style="margin-left: 10%;" v-if="record.link"><a :href="record.link" target="_blank" rel="noopener noreferrer">Link</a></span>
    <div v-if="record.comments && record.comments.length">
      <strong>Comments:</strong>
      <ul>
        <div v-for="(c, i) in record.comments" :key="i">
          评论：{{ i + 1 }}
          <p v-html="renderedComments[i]"></p>
        </div>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

const props = defineProps({ record: { type: Object, required: true } })

const renderedComments = computed(() => {
  const cs = props.record.comments || []
  return cs.map(c => DOMPurify.sanitize(marked.parse(String(c) || '')))
})
</script>

<style scoped>
.record h2 { margin: 0 0 0.5rem }
.record ul { padding-left: 1rem }
.record a { color: #42b983 }
.record p { background-color: whitesmoke;}
</style>
