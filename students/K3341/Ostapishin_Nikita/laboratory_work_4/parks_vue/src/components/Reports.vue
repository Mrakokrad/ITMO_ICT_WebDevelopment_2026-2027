<script>
import { request } from '../api'

export default {
  data() {
    return {
      counts: null, employees: [], employeeTotals: [], popular: [], colleagues: [],
      employee: null, start: '', end: '', periodRows: [], report: null, error: ''
    }
  },
  async mounted() {
    try {
      this.counts = await request('/analytics/sites/')
      this.employees = await request('/api/employees/')
      this.employeeTotals = await request('/analytics/employees/')
      this.popular = await request('/analytics/popular-species/')
      this.report = await request('/report/')
    } catch (error) { this.error = error.message }
  },
  methods: {
    async findColleagues() {
      this.error = ''
      try {
        this.colleagues = await request('/analytics/coworkers/?employee=' + this.employee)
      } catch (error) { this.error = error.message }
    },
    async showPeriod() {
      this.error = ''
      try {
        this.periodRows = await request('/analytics/employee-plants/?start=' + this.start + '&end=' + this.end)
      } catch (error) { this.error = error.message }
    }
  }
}
</script>

<template>
  <h1>Отчёты</h1>
  <v-alert v-if="error" type="error">{{ error }}</v-alert>
  <section v-if="counts">
    <h2>Количество объектов</h2>
    <p>Обслуживаются: {{ counts.serviced }}. Не обслуживаются: {{ counts.unserviced }}.</p>
  </section>
  <h2>Количество объектов у каждого сотрудника</h2>
  <v-table>
    <thead><tr><th>Сотрудник</th><th>Объектов</th></tr></thead>
    <tbody><tr v-for="item in employeeTotals" :key="item.id"><td>{{ item.name }}</td><td>{{ item.site_count }}</td></tr></tbody>
  </v-table>
  <h2>Коллеги на тех же объектах</h2>
  <form class="edit-form" @submit.prevent="findColleagues">
    <v-select v-model="employee" :items="employees" item-title="name" item-value="id" label="Сотрудник" />
    <v-btn type="submit" color="primary">Показать коллег</v-btn>
  </form>
  <p v-for="item in colleagues" :key="item.id">{{ item.name }}</p>
  <h2>Самый распространённый вид растения</h2>
  <p v-for="item in popular" :key="item.name">{{ item.name }}: {{ item.count }}</p>
  <h2>Растения по сотрудникам и объектам за период</h2>
  <form class="edit-form" @submit.prevent="showPeriod">
    <v-text-field v-model="start" type="date" label="Начало периода" required />
    <v-text-field v-model="end" type="date" label="Конец периода" required />
    <v-btn type="submit" color="primary">Сформировать</v-btn>
  </form>
  <v-table>
    <thead><tr><th>Сотрудник</th><th>Объект</th><th>Растений</th></tr></thead>
    <tbody><tr v-for="(item, index) in periodRows" :key="index"><td>{{ item.employee__name }}</td><td>{{ item.plant__zone__site__name }}</td><td>{{ item.count }}</td></tr></tbody>
  </v-table>
  <section v-if="report">
    <h2>Насаждения на обслуживаемых объектах</h2>
    <v-table>
      <thead><tr><th>Объект</th><th>Жизненная форма</th><th>Вид</th><th>Количество</th></tr></thead>
      <tbody><tr v-for="(item, index) in report.rows" :key="index"><td>{{ item.zone__site__name }}</td><td>{{ item.species__life_form }}</td><td>{{ item.species__name }}</td><td>{{ item.count }}</td></tr></tbody>
    </v-table>
    <h3>Итого по объектам</h3>
    <p v-for="item in report.sites" :key="item.id">{{ item.name }}: {{ item.total }}</p>
    <p><strong>Всего растений: {{ report.total }}</strong></p>
  </section>
</template>
