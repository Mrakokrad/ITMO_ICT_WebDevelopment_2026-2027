<script>
import { request } from '../api'

export default {
  data() {
    return { rows: [], editId: null, error: '', form: {"name": "", "address": "", "is_serviced": true, "contract_details": "", "decorators": []}, decorators: [], detail: null }
  },
  mounted() { this.load() },
  methods: {
    async load() {
      try {
        this.rows = await request('/api/sites/')
        this.decorators = await request('/api/decorators/')
      } catch (error) { this.error = error.message }
    },
    edit(row) {
      this.editId = row.id
      this.error = ''
      this.form = {
        name: row.name,
        address: row.address,
        is_serviced: row.is_serviced,
        contract_details: row.contract_details,
        decorators: row.decorators.slice(),
      }
    },
    cancel() {
      this.editId = null
      this.form = {"name": "", "address": "", "is_serviced": true, "contract_details": "", "decorators": []}
    },
    async save() {
      this.error = ''
      try {
        const path = '/api/sites/' + (this.editId ? this.editId + '/' : '')
        await request(path, this.editId ? 'PUT' : 'POST', this.form)
        this.cancel()
        await this.load()
      } catch (error) { this.error = error.message }
    },
    async remove(row) {
      if (!confirm('Удалить запись?')) return
      this.error = ''
      try {
        await request('/api/sites/' + row.id + '/', 'DELETE')
        await this.load()
      } catch (error) { this.error = error.message }
    },
    async showDetails(row) {
      try { this.detail = await request('/api/sites/' + row.id + '/') }
      catch (error) { this.error = error.message }
    }
  }
}
</script>

<template>
  <h1>Объекты</h1>
  <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
  <h2>{{ editId ? 'Изменить запись' : 'Добавить запись' }}</h2>
  <form class="edit-form" @submit.prevent="save">
    <v-text-field v-model="form.name" label="Название" type="text" required />
    <v-text-field v-model="form.address" label="Адрес" type="text" required />
    <v-checkbox v-model="form.is_serviced" label="Обслуживается" />
    <v-text-field v-model="form.contract_details" label="Реквизиты договора" :required="form.is_serviced" />
    <v-select v-model="form.decorators" :items="decorators" item-title="name" item-value="id" label="Декораторы" multiple />
    <v-btn type="submit" color="primary">Сохранить</v-btn>
    <v-btn v-if="editId" variant="text" @click="cancel">Отмена</v-btn>
  </form>
  <v-table>
    <thead><tr>
      <th>Название</th>
      <th>Адрес</th>
      <th>Обслуживается</th>
      <th>Договор</th>
      <th>Декораторы</th>
      <th>Действия</th>
    </tr></thead>
    <tbody><tr v-for="row in rows" :key="row.id">
      <td>{{ row.name }}</td>
      <td>{{ row.address }}</td>
      <td>{{ row.is_serviced ? 'Да' : 'Нет' }}</td>
      <td>{{ row.contract_details }}</td>
      <td>{{ row.decorators.map(id => decorators.find(item => item.id === id)?.name).join(', ') }}</td>
      <td>
        <v-btn size="small" variant="text" @click="edit(row)">Изменить</v-btn>
        <v-btn size="small" variant="text" color="error" @click="remove(row)">Удалить</v-btn>
        <v-btn size="small" variant="text" @click="showDetails(row)">Подробнее</v-btn>
      </td>
    </tr></tbody>
  </v-table>
  <section v-if="detail">
    <h2>{{ detail.name }}</h2>
    <h3>Зоны</h3><p v-for="zone in detail.zones" :key="zone.id">{{ zone.name }}</p>
    <h3>Декораторы</h3><p v-for="decorator in detail.decorators" :key="decorator.id">{{ decorator.name }}</p>
    <v-btn variant="text" @click="detail = null">Закрыть</v-btn>
  </section>
</template>
