import { defineStore } from 'pinia'
import * as api from '@/stores/api.js'

// coisas a atualizar no GDD
// userPoints -> XP´
// currentLevel -> virou um getter caso seja um valor fixo de XP
// day -> {data, sleepHours, energySpent, XPgained, emotion, tasksCompleted}
// task -> {id, name, description, points, energy, completed, dateCompleted, dateStart, dateEnd}
// badge -> {id, date}
// Definir a forma de guardar dados
// user -> {id, name, email, title, badges, avatar, energy, XP, tasks, days, password}



export const equilibraStore = defineStore('equlibra',{
  state: () => ({
    user: [],
  //   badges: [{
  //     id: 1,
  //     name: 'badge1',
  //     description: 'badge1 description',
  //     img: 'badge1.png'
  //   },
  // ],
  }),

  getters: {
    getEnergy: (state) => state.user.energy,
    getXP: (state) => state.user.xP,
    getLevel: (state) => state.user.xP >= 500 ? Math.floor(state.user.xP / 500) : 0,
    getTasks: (state) => state.user.tasks,
    getName: (state) => state.user.name,
    getEmail: (state) => state.user.email,
    getTitle: (state) => state.user.title,
    getBadges: (state) => state.user.badges,
    getAvatar: (state) => state.user.avatar,
    getDays: (state) => state.user.days,
    getSleepHours: (state) => {
      const total = [];
      for (const element of state.days) {
        total.push({ 
          sleepHours: element.sleepHours,
          days: element.days
         });
      }
      return total;
    },

  },

  actions: {
    // valor final de energia
    updateEnergy(value) {
      this.user.energy = value;
    },

    // valor adicionado ao XP
    addXP(value) {
      this.user.XP += value;
    },

    // adicionar task
    addTask(task) {
      this.user.tasks.push(task);
    },

  },

  actions: {
    // this.loadUser();
    async loadUser(id) {
      console.log('User data loaded:');
      try {
        let data = await api.get(`http://localhost:3000`,`user/${id}`);
        this.user = data;
        
      } catch (error) {
        alert(error.message);
      }
    }
  }

})
