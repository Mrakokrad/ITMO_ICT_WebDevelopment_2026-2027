<script>
import { request } from '../api'

export default {
  data() {
    return {
      rows: [], editId: null, error: '', zones: [], species: [], detail: null,
      seasons: { winter: 'Зима', spring: 'Весна', summer: 'Лето', autumn: 'Осень' },
      form: { zone: null, local_number: 1, species: null, planted_on: '', age_at_planting: 0 }
    }
  },
  mounted() { this.load() },
  methods: {
    async load() {
      try {
        this.detail = null
        this.rows = await request('/api/plants/')
        this.zones = await request('/api/zones/')
        this.zones = this.zones.map(zone => ({ ...zone, name: zone.site_name + ' / ' + zone.name }))
        this.species = await request('/api/species/')
      } catch (error) { this.error = error.message }
    },
    edit(row) {
      this.editId = row.id
      this.error = ''
      this.form = {
        zone: row.zone,
        local_number: row.local_number,
        species: row.species,
        planted_on: row.planted_on,
        age_at_planting: row.age_at_planting,
      }
    },
    cancel() {
      this.editId = null
      this.form = {"zone": null, "local_number": 1, "species": null, "planted_on": "", "age_at_planting": 0}
    },
    async save() {
      this.error = ''
      try {
        const path = '/api/plants/' + (this.editId ? this.editId + '/' : '')
        await request(path, this.editId ? 'PUT' : 'POST', this.form)
        this.cancel()
        await this.load()
      } catch (error) { this.error = error.message }
    },
    async remove(row) {
      if (!confirm('Удалить запись?')) return
      this.error = ''
      try {
        await request('/api/plants/' + row.id + '/', 'DELETE')
        await this.load()
      } catch (error) { this.error = error.message }
    },
    async showWatering(row) {
      this.error = ''
      this.detail = null
      try {
        this.detail = await request('/api/plants/' + row.id + '/')
      } catch (error) { this.error = error.message }
    }
  }
}
</script>

<template>
  <h1>Растения</h1>
  <v-alert v-if="error" type="error" class="mb-4">{{ error }}</v-alert>
  <h2>{{ editId ? 'Изменить запись' : 'Добавить запись' }}</h2>
  <form class="edit-form" @submit.prevent="save">
    <v-select v-model="form.zone" :items="zones" item-title="name" item-value="id" label="Зона" />
    <v-text-field v-model="form.local_number" label="Номер в зоне" type="number" min="1" required />
    <v-select v-model="form.species" :items="species" item-title="name" item-value="id" label="Вид" />
    <v-text-field v-model="form.planted_on" label="Дата высадки" type="date" required />
    <v-text-field v-model="form.age_at_planting" label="Возраст при высадке, лет" type="number" min="0" required />
    <v-btn type="submit" color="primary">Сохранить</v-btn>
    <v-btn v-if="editId" variant="text" @click="cancel">Отмена</v-btn>
  </form>
  <v-table>
    <thead><tr>
      <th>Зона</th>
      <th>Номер в зоне</th>
      <th>Вид</th>
      <th>Дата высадки</th>
      <th>Возраст при высадке, лет</th>
      <th>Текущий возраст, лет</th>
      <th>Действия</th>
    </tr></thead>
    <tbody><tr v-for="row in rows" :key="row.id">
      <td>{{ zones.find(item => item.id === row.zone)?.name || '—' }}</td>
      <td>{{ row.local_number }}</td>
      <td>{{ species.find(item => item.id === row.species)?.name || '—' }}</td>
      <td>{{ row.planted_on }}</td>
      <td>{{ row.age_at_planting }}</td>
      <td>{{ row.age }}</td>
      <td>
        <v-btn size="small" variant="text" @click="edit(row)">Изменить</v-btn>
        <v-btn size="small" variant="text" color="error" @click="remove(row)">Удалить</v-btn>
        <v-btn size="small" variant="text" @click="showWatering(row)">Полив</v-btn>
      </td>
    </tr></tbody>
  </v-table>
  <section v-if="detail">
    <h2>Полив: {{ detail.species_name }}, №{{ detail.local_number }}</h2>
    <p v-if="!detail.watering_rules.length">Режим полива не задан.</p>
    <p v-for="rule in detail.watering_rules" :key="rule.id">
      {{ seasons[rule.season] }}: раз в {{ rule.every_days }} дн., {{ rule.time.slice(0, 5) }}, {{ rule.liters }} л
    </p>
    <v-btn variant="text" @click="detail = null">Закрыть</v-btn>
  </section>
</template>
