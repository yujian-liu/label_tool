<template>
  <div class="label-panel">
    <h3>标签</h3>
    <div v-if="record">
      <div id="like">
        <p>like:</p>
        <div class="add">
          <select v-model="selectedCategoryLike">
            <option value="" disabled>选择分类</option>
            <option v-for="(value, key) in categoryData" :key="key" :value="key">{{ key }}</option>
          </select>
          <select v-model="selectedSubcategoryLike" :disabled="!selectedCategoryLike">
            <option value="" disabled>选择子分类</option>
            <option v-for="subcategory in subcategoriesLike" :key="subcategory" :value="subcategory">{{ subcategory }}
            </option>
          </select>
          <select v-model="selectedLabelLike" :disabled="!selectedSubcategoryLike">
            <option value="" disabled>选择标签</option>
            <option v-for="label in labelsLike" :key="label" :value="label">{{ label }}</option>
          </select>
          <button @click="addLabel('like')">添加</button>
        </div>
        <div v-for="(c, i) in record.classification.like" :key="i">
          <div class="label">{{ c.Category }} - {{ c.Subcategory }} - {{ c.Label }}
            <button @click="deleteLabel(c, 'like')">删除</button>
          </div>
        </div>
      </div>
      <div id="dislike">
        <p>dislike:</p>
        <div class="add">
          <select v-model="selectedCategoryDislike">
            <option value="" disabled>选择分类</option>
            <option v-for="(value, key) in categoryData" :key="key" :value="key">{{ key }}</option>
          </select>
          <select v-model="selectedSubcategoryDislike" :disabled="!selectedCategoryDislike">
            <option value="" disabled>选择子分类</option>
            <option v-for="subcategory in subcategoriesDislike" :key="subcategory" :value="subcategory">{{ subcategory
              }}</option>
          </select>
          <select v-model="selectedLabelDislike" :disabled="!selectedSubcategoryDislike">
            <option value="" disabled>选择标签</option>
            <option v-for="label in labelsDislike" :key="label" :value="label">{{ label }}</option>
          </select>
          <button @click="addLabel('dislike')">添加</button>
        </div>
        <div v-for="(c, i) in record.classification.dislike" :key="i">
          <div class="label">{{ c.Category }} - {{ c.Subcategory }} - {{ c.Label }}
            <button @click="deleteLabel(c, 'dislike')">删除</button>
          </div>
        </div>
      </div>
      <div id="neutral">
        <p>neutral:</p>
        <div class="add">
          <select v-model="selectedCategoryNeutral">
            <option value="" disabled>选择分类</option>
            <option v-for="(value, key) in categoryData" :key="key" :value="key">{{ key }}</option>
          </select>
          <select v-model="selectedSubcategoryNeutral" :disabled="!selectedCategoryNeutral">
            <option value="" disabled>选择子分类</option>
            <option v-for="subcategory in subcategoriesNeutral" :key="subcategory" :value="subcategory">{{ subcategory
              }}</option>
          </select>
          <select v-model="selectedLabelNeutral" :disabled="!selectedSubcategoryNeutral">
            <option value="" disabled>选择标签</option>
            <option v-for="label in labelsNeutral" :key="label" :value="label">{{ label }}</option>
          </select>
          <button @click="addLabel('neutral')">添加</button>
        </div>
        <div v-for="(c, i) in record.classification.neutral" :key="i">
          <div class="label">
            {{ c.Category }} - {{ c.Subcategory }} - {{ c.Label }}
            <button @click="deleteLabel(c, 'neutral')">删除</button>
          </div>
        </div>
      </div>
      <div id="complete">
        <button @click="resetRecord">重置</button>
        <button @click="completeRecord">完成</button>
      </div>
    </div>
    <div v-else>未选择记录</div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';

const props = defineProps({ record: { type: Object, default: null } });
// like selections
const selectedCategoryLike = ref('');
const selectedSubcategoryLike = ref('');
const selectedLabelLike = ref('');
const subcategoriesLike = ref([]);
const labelsLike = ref([]);
// dislike selections
const selectedCategoryDislike = ref('');
const selectedSubcategoryDislike = ref('');
const selectedLabelDislike = ref('');
const subcategoriesDislike = ref([]);
const labelsDislike = ref([]);
// neutral selections
const selectedCategoryNeutral = ref('');
const selectedSubcategoryNeutral = ref('');
const selectedLabelNeutral = ref('');
const subcategoriesNeutral = ref([]);
const labelsNeutral = ref([]);
const categoryData = ref({});

onMounted(async () => {
  try {
    const res = await fetch('http://localhost:4000/api/categories');
    if (!res.ok) throw new Error('failed to fetch categories');
    categoryData.value = await res.json();
  } catch (e) {
    console.error(e);
  }
});

// like watchers
watch(() => selectedCategoryLike.value, (newCategory) => {
  subcategoriesLike.value = categoryData.value[newCategory] ? Object.keys(categoryData.value[newCategory]) : [];
  selectedSubcategoryLike.value = '';
  labelsLike.value = [];
});
watch(() => selectedSubcategoryLike.value, (newSubcategory) => {
  labelsLike.value = categoryData.value[selectedCategoryLike.value]?.[newSubcategory] || [];
  selectedLabelLike.value = '';
});
// dislike watchers
watch(() => selectedCategoryDislike.value, (newCategory) => {
  subcategoriesDislike.value = categoryData.value[newCategory] ? Object.keys(categoryData.value[newCategory]) : [];
  selectedSubcategoryDislike.value = '';
  labelsDislike.value = [];
});
watch(() => selectedSubcategoryDislike.value, (newSubcategory) => {
  labelsDislike.value = categoryData.value[selectedCategoryDislike.value]?.[newSubcategory] || [];
  selectedLabelDislike.value = '';
});
// neutral watchers
watch(() => selectedCategoryNeutral.value, (newCategory) => {
  subcategoriesNeutral.value = categoryData.value[newCategory] ? Object.keys(categoryData.value[newCategory]) : [];
  selectedSubcategoryNeutral.value = '';
  labelsNeutral.value = [];
});
watch(() => selectedSubcategoryNeutral.value, (newSubcategory) => {
  labelsNeutral.value = categoryData.value[selectedCategoryNeutral.value]?.[newSubcategory] || [];
  selectedLabelNeutral.value = '';
});

const emit = defineEmits(['completed']);

const addLabel = async (target = 'neutral') => {
  if (!props.record) return;
  let cat, sub, lab;
  if (target === 'like') {
    cat = selectedCategoryLike.value; sub = selectedSubcategoryLike.value; lab = selectedLabelLike.value;
  } else if (target === 'dislike') {
    cat = selectedCategoryDislike.value; sub = selectedSubcategoryDislike.value; lab = selectedLabelDislike.value;
  } else {
    cat = selectedCategoryNeutral.value; sub = selectedSubcategoryNeutral.value; lab = selectedLabelNeutral.value;
  }
  if (cat && sub && lab) {
    const newLabel = {
      Category: cat,
      Subcategory: sub,
      Label: lab,
      Type: target,
    };

    try {
      const res = await fetch(`http://localhost:4000/api/records/${props.record.id}/labels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLabel),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'failed to add label');

      // update local record display
      if (!props.record.classification) props.record.classification = { like: [], dislike: [], neutral: [] };
      if (!Array.isArray(props.record.classification[target])) props.record.classification[target] = [];
      props.record.classification[target].push(data.label || newLabel);
      // clear selections for this target
      if (target === 'like') { selectedCategoryLike.value = ''; selectedSubcategoryLike.value = ''; selectedLabelLike.value = ''; }
      else if (target === 'dislike') { selectedCategoryDislike.value = ''; selectedSubcategoryDislike.value = ''; selectedLabelDislike.value = ''; }
      else { selectedCategoryNeutral.value = ''; selectedSubcategoryNeutral.value = ''; selectedLabelNeutral.value = ''; }
    } catch (e) {
      console.error('添加标签失败', e);
      alert('添加标签失败: ' + (e.message || e));
    }
  }
};

const deleteLabel = async (labelObj, target = 'neutral') => {
  if (!props.record) return;
  const payload = Object.assign({}, labelObj, { Type: target });
  try {
    const res = await fetch(`http://localhost:4000/api/records/${props.record.id}/labels`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'failed to delete label');

    // remove from local record
    if (props.record.classification && Array.isArray(props.record.classification[target])) {
      const idx = props.record.classification[target].findIndex(l => l.Category === labelObj.Category && l.Subcategory === labelObj.Subcategory && l.Label === labelObj.Label);
      if (idx !== -1) props.record.classification[target].splice(idx, 1);
    }
  } catch (e) {
    console.error('删除标签失败', e);
    alert('删除标签失败: ' + (e.message || e));
  }
};

const completeRecord = async () => {
  if (!props.record) return;
  try {
    const res = await fetch(`http://localhost:4000/api/records/${props.record.id}/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'failed to complete record');
    props.record.labeled = true;
    emit('completed');
  } catch (e) {
    console.error('标记完成失败', e);
    alert('标记完成失败: ' + (e.message || e));
  }
};

const resetRecord = async () => {
  if (!props.record) return;
  try {
    const res = await fetch(`http://localhost:4000/api/records/${props.record.id}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'failed to reset record');
    props.record.labeled = false;
    emit('reset');
  } catch (e) {
    console.error('重置失败', e);
    alert('重置失败: ' + (e.message || e));
  }
};
</script>

<style scoped>
.label-panel {
  padding: 0.5rem
}

.label-panel p {
  margin: 5px 0;
}

.json {
  background: #f8f8f8;
  padding: 0.5rem;
  border-radius: 4px;
  max-height: 200px;
  overflow: auto
}

.field {
  margin-top: 0.5rem
}

.field input {
  width: 100%;
  padding: 0.25rem;
}

.label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f5f5f5;
  padding: 8px 10px;
  border: 1px solid #eee;
  margin-top: 5px;
}
#complete{
  display: flex;
  justify-content: space-evenly;
  margin-top: 10px;
}
</style>
