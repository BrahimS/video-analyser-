export const fr = {
  app: {
    title: "Analyseur Vidéo",
    tagline: "Téléversez une vidéo, obtenez une transcription et un résumé.",
  },
  upload: {
    dropzone: "Glissez une vidéo ici ou cliquez pour choisir un fichier",
    submit: "Analyser la vidéo",
    uploading: "Téléversement…",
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
    transcriptTitle: "Transcription",
    summaryTitle: "Résumé",
    mockNotice: "Mode démonstration : fournisseur d'IA non configuré.",
    backHome: "← Nouvelle analyse",
  },
  errors: {
    generic: "Une erreur est survenue. Réessayez.",
    jobNotFound: "Analyse introuvable.",
  },
} as const;

export type Messages = typeof fr;
