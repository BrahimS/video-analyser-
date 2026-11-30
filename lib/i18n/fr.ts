export const fr = {
  app: {
    title: "Analyseur Vidéo",
    tagline: "Téléversez une vidéo, obtenez une transcription et un résumé.",
  },
  upload: {
    dropzone: "Glissez une vidéo ici ou cliquez pour choisir un fichier",
    selectFile: "Choisir un fichier",
    submit: "Analyser la vidéo",
    uploading: "Téléversement…",
    maxSize: (maxMb: number) => `Taille maximum : ${maxMb} Mo`,
    invalidType: "Format non pris en charge. Choisissez un fichier vidéo.",
    tooLarge: (maxMb: number) => `Fichier trop lourd (maximum ${maxMb} Mo).`,
  },
  job: {
    status: {
      uploaded: "Vidéo reçue",
      extracting: "Extraction de l'audio…",
      transcribing: "Transcription en cours…",
      summarizing: "Génération du résumé…",
      done: "Analyse terminée",
      failed: "Échec de l'analyse",
    },
    errorCodes: {
      extract_failed: "L'extraction de l'audio a échoué.",
      transcribe_failed: "La transcription a échoué.",
      summarize_failed: "La génération du résumé a échoué.",
      unknown_failed: "Une erreur inattendue est survenue.",
    } as Record<string, string>,
    retryHint: "Vous pouvez téléverser la vidéo à nouveau.",
    transcriptTitle: "Transcription",
    summaryTitle: "Résumé",
    mockNotice: "Mode démonstration : fournisseur d'IA non configuré.",
    providersLabel: (transcription: string, summary: string) =>
      `Transcription : ${transcription} · Résumé : ${summary}`,
    recentTitle: "Analyses récentes",
    empty: "Aucune analyse pour le moment.",
    backHome: "← Nouvelle analyse",
  },
  errors: {
    generic: "Une erreur est survenue. Réessayez.",
    jobNotFound: "Analyse introuvable.",
  },
} as const;

export type Messages = typeof fr;
