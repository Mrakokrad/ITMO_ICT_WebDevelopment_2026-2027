<script>
import { request } from '../api'

export default {
  data() {
    return { rows: [], editId: null, error: '', form: {"plant": null, "employee": null, "date": ""}, plants: [], employees: [] }
  },
  mounted() { this.load() },
  methods: {
    async load() {
      try {
        this.rows = await request('/api/care-assignments/')
        this.plants = await request('/api/plants/')
        this.plants = this.plants.map(plant => ({ ...plant, name: plant.species_name + ' №' + plant.local_number + ', ' + plant.site_name + ', ' + plant.zone_name }))
        this.employees = await request('/api/employees/')
      } catch (error) { this.error = error.message }
    },
    edit(row) {
      this.editId = row.id
      this.error = ''
      this.form = {
        plant: row.plant,
        employee: row.employee,
        date: row.date,
      }
    },
    cancel() {
      this.editId = null
      this.form = {"plant": null, "employee": null, "date": ""}
    },
    async save() {
      this.error = ''
      try {
        const path = '/api/care-assignments/' + (this.editId ? this.editId + '/' : '')
        await request(path, this.editId ? 'PUT' : 'POST', this.form)
        this.cancel()
        await this.load()
      } catch (error) { this.error = error.message }
    },
    async remove(row) {
      if (!confirm('Удалить запись?')) return
      this.error = ''
      try {
        await request('/api/care-assignments/' + row.id + '/', 'DELETE')
        await this.load()
      } catch (error) { this.error = error.message }
    }
  }
}
</script>

<template>
  <h1>График ухода</h1>
  <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
  <h2>{{ editId ? 'Изменить запись' : 'Добавить запись' }}</h2>
  <form class="edit-form" @submit.prevent="save">
    <v-select v-model="form.plant" :items="plants" item-title="name" item-value="id" label="Растение" />
    <v-select v-model="form.employee" :items="employees" item-title="name" item-value="id" label="Сотрудник" />
    <v-text-field v-model="form.date" label="Дата" type="date" required />
    <v-btn type="submit" color="primary">Сохранить</v-btn>
    <v-btn v-if="editId" variant="text" @click="cancel">Отмена</v-btn>
  </form>
  <v-table>
    <thead><tr>
      <th>Растение</th>
      <th>Сотрудник</th>
      <th>Дата</th>
      <th>Действия</th>
    </tr></thead>
    <tbody><tr v-for="row in rows" :key="row.id">
      <td>{{ plants.find(item => item.id === row.plant)?.name || '—' }}</td>
      <td>{{ employees.find(item => item.id === row.employee)?.name || '—' }}</td>
      <td>{{ row.date }}</td>
      <td>
        <v-btn size="small" variant="text" @click="edit(row)">Изменить</v-btn>
        <v-btn size="small" variant="text" color="error" @click="remove(row)">Удалить</v-btn>
      </td>
    </tr></tbody>
  </v-table>
</template>
