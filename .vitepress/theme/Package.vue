<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import versions from '../../site/versions.json'

const { page } = useData()
const id = computed(() => page.value.relativePath.split('/')[0])
const names = { spring: 'spring-flashapi', python: 'python-flashapi', client: '@flashapi/client' }
</script>

<template>
  <p v-if="names[id]" class="package paper" :class="id">{{ names[id] }} <b>{{ versions[id] }}</b></p>
</template>
