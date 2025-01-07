<template>
  <Sidebar ref="sidebarRef" />
  <router-view></router-view>
</template>

<script setup>
import { ref, provide } from 'vue'
import Sidebar from '@/components/Sidebar.vue'

const sidebarRef = ref(null)
provide('sidebarRef', sidebarRef)
</script> 