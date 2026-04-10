type Lang = 'fr' | 'en';

interface Translations {
  [key: string]: string;
}

const fr: Translations = {
  // Tabs
  'tabs.home': 'Accueil',
  'tabs.create': 'Créer',
  'tabs.settings': 'Réglages',

  // Home screen
  'home.title': 'Misotaf',
  'home.flames': 'jours consécutifs',
  'home.activeObjectives': 'Objectifs en cours',
  'home.completedObjectives': 'Objectifs terminés',
  'home.noObjectives': 'Aucun objectif pour le moment.\nCréez votre premier objectif !',
  'home.validate': 'Valider',
  'home.success': 'Réussi ✅',
  'home.fail': 'Échoué ❌',
  'home.streakLabel': '🔥 Série',
  'home.noActiveObjectives': 'Aucun objectif actif',
  'home.noCompletedObjectives': 'Aucun objectif terminé',

  // Create screen
  'create.title': 'Nouvel objectif',
  'create.nameLabel': 'Nom de l\'objectif',
  'create.namePlaceholder': 'Ex: Méditer 10 minutes',
  'create.frequencyLabel': 'Fréquence',
  'create.daily': 'Quotidien',
  'create.weekly': 'Hebdomadaire',
  'create.durationLabel': 'Durée (en jours)',
  'create.durationPlaceholder': '30',
  'create.startDateLabel': 'Date de début',
  'create.submitButton': 'Créer l\'objectif',
  'create.titleRequired': 'Le nom est requis',
  'create.durationMin': 'La durée minimale est de 7 jours',
  'create.success': 'Objectif créé avec succès !',

  // Settings screen
  'settings.title': 'Réglages',
  'settings.language': 'Langue',
  'settings.notifications': 'Notifications',
  'settings.morningNotification': 'Notification matin',
  'settings.eveningNotification': 'Notification soir',
  'settings.saveButton': 'Enregistrer',
  'settings.permissionsButton': 'Autoriser les notifications',
  'settings.permissionsGranted': 'Notifications autorisées ✅',
  'settings.permissionsDenied': 'Notifications non autorisées',
  'settings.saved': 'Réglages enregistrés',
  'settings.timeFormat': 'Format HH:MM (ex: 08:00)',

  // Objective detail
  'detail.calendarTitle': 'Calendrier',
  'detail.successDays': 'Jours réussis',
  'detail.failedDays': 'Jours échoués',
  'detail.totalDuration': 'Durée totale',
  'detail.daysRemaining': 'Jours restants',
  'detail.currentStreak': 'Série actuelle',
  'detail.startDate': 'Début',
  'detail.endDate': 'Fin',
  'detail.frequency': 'Fréquence',
  'detail.deleteButton': 'Supprimer',
  'detail.deleteConfirm': 'Supprimer cet objectif ?',
  'detail.deleteMessage': 'Cette action est irréversible.',

  // Validation
  'validate.title': 'Valider le jour',
  'validate.question': 'Avez-vous réussi aujourd\'hui ?',
  'validate.yesterday': 'Avez-vous réussi hier ?',
  'validate.successExtended': 'Bravo ! Continuez comme ça.',
  'validate.failExtended': 'Dommage. La durée a été prolongée de {days} jour(s).',
  'validate.gracePeriod': '⚠️ Validation en attente',

  // Common
  'common.yes': 'Oui',
  'common.no': 'Non',
  'common.cancel': 'Annuler',
  'common.ok': 'OK',
  'common.delete': 'Supprimer',
  'common.days': 'jours',
  'common.weeks': 'semaines',
  'common.day': 'jour',
  'common.week': 'semaine',
  'common.loading': 'Chargement...',
  'common.daysLeft': '{n} jour(s) restant(s)',
  'common.streakExtended': 'Durée prolongée de {days} jour(s)',

  // Frequency labels
  'freq.daily': 'Quotidien',
  'freq.weekly': 'Hebdomadaire',
};

const en: Translations = {
  // Tabs
  'tabs.home': 'Home',
  'tabs.create': 'Create',
  'tabs.settings': 'Settings',

  // Home screen
  'home.title': 'Misotaf',
  'home.flames': 'consecutive days',
  'home.activeObjectives': 'Active Objectives',
  'home.completedObjectives': 'Completed Objectives',
  'home.noObjectives': 'No objectives yet.\nCreate your first objective!',
  'home.validate': 'Validate',
  'home.success': 'Success ✅',
  'home.fail': 'Failed ❌',
  'home.streakLabel': '🔥 Streak',
  'home.noActiveObjectives': 'No active objectives',
  'home.noCompletedObjectives': 'No completed objectives',

  // Create screen
  'create.title': 'New Objective',
  'create.nameLabel': 'Objective Name',
  'create.namePlaceholder': 'e.g. Meditate 10 minutes',
  'create.frequencyLabel': 'Frequency',
  'create.daily': 'Daily',
  'create.weekly': 'Weekly',
  'create.durationLabel': 'Duration (in days)',
  'create.durationPlaceholder': '30',
  'create.startDateLabel': 'Start Date',
  'create.submitButton': 'Create Objective',
  'create.titleRequired': 'Name is required',
  'create.durationMin': 'Minimum duration is 7 days',
  'create.success': 'Objective created!',

  // Settings screen
  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.notifications': 'Notifications',
  'settings.morningNotification': 'Morning Notification',
  'settings.eveningNotification': 'Evening Notification',
  'settings.saveButton': 'Save',
  'settings.permissionsButton': 'Allow Notifications',
  'settings.permissionsGranted': 'Notifications allowed ✅',
  'settings.permissionsDenied': 'Notifications not allowed',
  'settings.saved': 'Settings saved',
  'settings.timeFormat': 'Format HH:MM (e.g. 08:00)',

  // Objective detail
  'detail.calendarTitle': 'Calendar',
  'detail.successDays': 'Successful Days',
  'detail.failedDays': 'Failed Days',
  'detail.totalDuration': 'Total Duration',
  'detail.daysRemaining': 'Days Remaining',
  'detail.currentStreak': 'Current Streak',
  'detail.startDate': 'Start',
  'detail.endDate': 'End',
  'detail.frequency': 'Frequency',
  'detail.deleteButton': 'Delete',
  'detail.deleteConfirm': 'Delete this objective?',
  'detail.deleteMessage': 'This action cannot be undone.',

  // Validation
  'validate.title': 'Validate Day',
  'validate.question': 'Did you succeed today?',
  'validate.yesterday': 'Did you succeed yesterday?',
  'validate.successExtended': 'Great job! Keep it up.',
  'validate.failExtended': 'Too bad. Duration extended by {days} day(s).',
  'validate.gracePeriod': '⚠️ Validation pending',

  // Common
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.cancel': 'Cancel',
  'common.ok': 'OK',
  'common.delete': 'Delete',
  'common.days': 'days',
  'common.weeks': 'weeks',
  'common.day': 'day',
  'common.week': 'week',
  'common.loading': 'Loading...',
  'common.daysLeft': '{n} day(s) left',
  'common.streakExtended': 'Duration extended by {days} day(s)',

  // Frequency labels
  'freq.daily': 'Daily',
  'freq.weekly': 'Weekly',
};

const translations: Record<Lang, Translations> = { fr, en };

export function t(key: string, lang: Lang, params?: Record<string, string | number>): string {
  const dict = translations[lang] ?? translations['fr'];
  let str = dict[key] ?? key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    });
  }
  return str;
}
