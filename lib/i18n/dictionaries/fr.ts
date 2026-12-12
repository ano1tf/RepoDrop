/**
 * Dictionnaire de référence : **toutes** les clés de l'interface, en français.
 *
 * C'est la source de vérité du typage (`Dict = DeepStringify<typeof fr>`) : ajouter une clé ici
 * casse la compilation des quinze autres dictionnaires tant que la clé manque.
 * `tests/i18n.test.ts` contrôle aussi le contenu et les variables de chaque
 * traduction, ce que le typage seul ne peut pas vérifier.
 *
 * Les valeurs sont des chaînes simples ou des gabarits à accolades
 * (`{count}`, `{max}`) rendus par `lib/i18n/format.ts`. Pas de fonction dans
 * les dictionnaires : ils restent sérialisables et comparables par les tests.
 */

export const fr = {
  meta: {
    title: "RepoDrop : importez vos archives .rar, .zip et .tar sur GitHub",
    description:
      "Déposez une archive .rar, .zip, .tar ou .tar.gz et poussez votre code sur GitHub en un clic. Extraction sécurisée, aperçu avant envoi, sans terminal ni git.",
    loginTitle: "Connexion GitHub",
    loginDescription:
      "Connectez votre compte GitHub à RepoDrop pour créer un dépôt et pousser vos archives .rar, .zip ou .tar en un clic. Jeton chiffré, jamais stocké en base.",
    importTitle: "Importer une archive",
    importDescription:
      "Téléversez une archive .rar, .zip, .tar ou .tar.gz pour prévisualiser ses fichiers et la pousser vers un dépôt GitHub.",
    jobTitle: "Suivi de l'import",
  },

  nav: {
    rightToLeft: "Écriture de droite à gauche",
    howItWorks: "Comment ça marche",
    myRepos: "Mes dépôts",
    importArchive: "Importer une archive",
    importShort: "Importer",
    login: "Connexion",
    start: "Commencer",
    logout: "Déconnexion",
    avatarAlt: "Avatar de {login}",
    language: "Langue",
    languageChange: "Changer la langue",
    languageSearch: "Rechercher une langue…",
    languageEmpty: "Aucune langue ne correspond à votre recherche.",
    languageCurrent: "Langue actuelle : {name}",
  },

  home: {
    demoReadError: "Ce ZIP est illisible. Essayez une autre archive.",
    heroBadge: "Nouveau : .tar et .tar.gz",
    heroTitleLine1: "Vos archives de code,",
    heroTitleLine2: "sur GitHub en un glisser-déposer.",
    heroBody:
      "recevez un .rar, un .zip ou un .tar de projet ? connectez github, déposez l'archive, choisissez le dépôt : c'est poussé. sans terminal, sans clone, sans configuration.",
    ctaStart: "Commencer avec GitHub",
    ctaImport: "Importer une archive",
    ctaHow: "Comment ça marche",
    checkSandboxed: "Extraction sandboxée",
    checkToken: "Jeton GitHub chiffré",
    checkLanguages: "Interface disponible en {count} langues",

    statFormats: "formats d'archives",
    statFormatsSub: ".rar · .zip · .tar[.gz]",
    statCommands: "ligne de commande",
    statCommandsSub: "tout se fait au clic",
    statDuration: "du dépôt au push",
    statDurationSub: "aperçu inclus",
    statLanguages: "langues",
    statLanguagesSub: "interface et messages",

    stepsTitle: "Comment ça marche ?",
    stepsLead: "Trois étapes, deux minutes, aucune commande.",
    step1Title: "Connectez GitHub",
    step1Body:
      "Un simple clic d'autorisation. Nous demandons uniquement les scopes nécessaires, et votre jeton reste chiffré dans votre navigateur.",
    step2Title: "Déposez l'archive",
    step2Body:
      "Glissez votre .rar, .zip ou .tar. Extraction sandboxée, chemins vérifiés, aperçu complet avant l'envoi.",
    step3Title: "Pushez en un clic",
    step3Body:
      "Créez un dépôt ou poussez dans un dépôt existant. Le commit est créé avec votre identité GitHub.",

    featuresTitle: "Conçu pour être simple",
    featuresTitleAccent: "et sûr",
    featuresLead:
      "Importer du code doit être un jeu d'enfant, sans transformer le serveur en passoire.",
    feature1Title: "RAR, ZIP et TAR natifs",
    feature1Body:
      "Les .rar (RAR4/RAR5), .zip et .tar/.tar.gz s'ouvrent côté serveur. Aucun logiciel à installer, nulle part.",
    feature2Title: "Extraction verrouillée",
    feature2Body:
      "Anti zip-slip, anti bombes de décompression, .git embarqué et liens symboliques écartés. Vos dépôts restent propres.",
    feature3Title: "Aperçu avant push",
    feature3Body:
      "Fichiers, poids, dossier racine, node_modules : vous voyez exactement ce qui part, et vous gardez le contrôle.",
    feature4Title: "Zéro ligne de commande",
    feature4Body:
      "Pas de clone, pas de credentials git, pas de « git push -u origin ». L'outil fait tout à votre place.",
    feature5Title: "Dépôt existant ou neuf",
    feature5Body:
      "Créez un dépôt privé ou public, ou ajoutez l'archive à un dépôt existant, en branche dédiée si vous préférez.",

    formatsTitle: "Une archive, quel que soit son âge",
    formatsBody:
      "Les vieux .rar de Windows, les .zip d'un export, les .tar.gz d'un serveur Linux : tout est lu côté serveur, en streaming, avec les mêmes garde-fous. Le dossier racine unique est retiré automatiquement, et node_modules est exclu par défaut.",

    securityTitle: "Ce qu'on refuse, et pourquoi",
    securityLead:
      "Les archives sont extraites dans un espace temporaire. RepoDrop vérifie les chemins et limite la taille et le nombre de fichiers.",
    guard1Title: "Validation des chemins",
    guard1Body:
      "Chaque chemin est validé (../, absolus, UNC, NUL). Une seule tentative et l'archive entière est refusée.",
    guard2Title: "Bombes de décompression",
    guard2Body:
      "Les tailles déclarées sont cumulées avant écriture : {extract} décompressés et {files} fichiers au maximum.",
    guard3Title: "Jeton GitHub",
    guard3Body:
      "Cookie httpOnly chiffré (JWE A256GCM), push via GIT_ASKPASS. Jamais en base, jamais dans les logs.",
    guard4Title: "Quotas",
    guard4Body:
      "Envois d’archives : {uploads} par heure et par adresse IP. Push : {pushes} par heure et par compte.",
    limitsNote:
      "Limites par import : {upload} pour l’archive, {extract} après extraction, {files} fichiers.",

    faqTitle: "Questions fréquentes",
    faqLead:
      "Tout savoir sur l'import d'archives vers GitHub, les formats acceptés et la confidentialité de votre compte.",

    ctaTitle: "Prêt à importer votre projet sur GitHub ?",
    ctaLead:
      "Connectez-vous, déposez l’archive et vérifiez l’aperçu. Confirmez ensuite l’envoi.",

    mockFile: "mon-projet.zip",

    demoEyebrow: "À essayer sans compte",
    demoTitle: "De l’archive au dépôt GitHub.",
    demoTitleAccent: "Sans terminal.",
    demoLead:
      "Essayez avec un ZIP. L’aperçu se fait dans votre navigateur, sans envoi.",
    demoStep1: "Archive locale",
    demoStep2: "Aperçu des fichiers",
    demoStep3: "Dépôt prêt",
    demoFileMeta: "{size} · Fichiers : {count}",
    demoScan: "Exemple d’analyse",
    demoPushed: "Exemple de résultat",
    demoNoAccount: "Zéro compte, zéro terminal.",
    demoLocalBadge: "Local",
    demoDropHint: "Glissez un .zip ici",
    demoDropBrowse: "ou choisissez un fichier",
    demoDropCta: "Importer une archive",
    demoDropTooLarge: "Archive trop volumineuse : {max} maximum.",
    demoDropError: "Seuls les fichiers .zip sont acceptés.",
    demoReading: "Lecture de l'archive…",
    demoPreparing: "Préparation de l’aperçu…",
    demoReady: "Aperçu prêt",
    demoReadyMeta: "Fichiers détectés : {count} · lecture locale",
    demoPushCta: "Pousser sur GitHub",
    demoLocalNote:
      "Vos fichiers restent dans votre navigateur : rien n'est envoyé.",
    demoConnectTitle: "Fichier prêt !",
    demoConnectBody: "Connectez-vous à GitHub pour continuer l’import.",
    demoConnectNote:
      "Après l’aperçu, vous choisirez le dépôt et la branche avant d’envoyer le code.",
    demoConnectCta: "Se connecter avec GitHub",
    demoConnectLater: "Plus tard",
  },

  faq: {
    q1: "Comment mettre une archive .rar ou .zip sur GitHub sans utiliser Git ?",
    a1: "Connectez votre compte GitHub sur RepoDrop, glissez-déposez votre fichier .rar, .zip, .tar ou .tar.gz, vérifiez l'aperçu des fichiers extraits puis choisissez un nouveau dépôt ou un dépôt existant. RepoDrop crée le commit et pousse le code directement sous votre identité GitHub, sans terminal ni ligne de commande.",
    q2: "Quels formats d'archives et quelles tailles sont pris en charge ?",
    a2: "RepoDrop détecte et extrait les archives .rar (RAR4 et RAR5), .zip, .tar, .tar.gz et .tgz. Taille maximale : {upload} par archive, {extract} après extraction et {files} fichiers.",
    q3: "Mon jeton GitHub et mon code source privé sont-ils stockés ?",
    a3: "Non. Votre jeton OAuth GitHub est conservé uniquement dans un cookie httpOnly chiffré (JWE A256GCM) dans votre navigateur : il n'est jamais écrit en base de données ni dans les journaux. Les fichiers extraits résident dans un espace temporaire isolé puis sont purgés automatiquement après le push.",
    q4: "Puis-je envoyer une archive vers un dépôt GitHub existant sans écraser mon travail ?",
    a4: "Oui. Vous pouvez créer un dépôt neuf (public ou privé), pousser sur une branche dédiée d'un dépôt existant afin de préserver la branche principale, ou choisir explicitement l'option de remplacement complet du code avec confirmation.",
    q5: "Que deviennent le dossier racine unique et node_modules lors de l'import ?",
    a5: "Lorsque l'archive contient un unique dossier englobant (par exemple mon-projet/), RepoDrop propose de le retirer automatiquement pour placer vos fichiers directement à la racine du dépôt. Les dossiers node_modules, .git embarqués et fichiers système superflus (.DS_Store, __MACOSX) sont écartés par défaut.",
  },

  login: {
    title: "Connexion à RepoDrop",
    description:
      "Autorisez l'accès à GitHub pour créer des dépôts et pousser vos archives.",
    continueWithGithub: "Continuer avec GitHub",
    scopesLead: "Autorisations demandées sur GitHub",
    scopes: {
      repo: "Lister les dépôts publics et privés auxquels vous avez accès, créer un dépôt et y envoyer du code.",
      workflow:
        "Importer et mettre à jour les workflows GitHub Actions de votre projet.",
      delete_repo:
        "Supprimer un dépôt uniquement après votre confirmation dans le navigateur de dépôts.",
    },
    bulletCookie: "Cookie httpOnly chiffré (A256GCM)",
    bulletLogout: "Déconnexion = jeton effacé du navigateur",
    devMode: "Mode développement",
    devLogin: "Connexion directe (GH_TOKEN du serveur)",
    errorState: "La session de connexion a expiré. Réessayez.",
    errorOauth: "GitHub a refusé l'autorisation. Réessayez depuis le début.",
    errorConfig:
      "L'application n'est pas configurée : renseignez GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET puis relancez.",
    errorDevauth:
      "Mode dev : le jeton GH_TOKEN du serveur est absent ou invalide.",
    errorGeneric: "Erreur de connexion.",
  },

  importPage: {
    title: "Importer une archive",
    dropTitle: "Déposez votre archive, elle finit sur GitHub.",
    lead: "Déposez un fichier .rar, .zip ou .tar (aussi .tar.gz) contenant votre code. Vous verrez un aperçu complet avant tout envoi vers GitHub.",
    browseLead:
      "Vous voulez d'abord regarder ce qu'il y a déjà sur votre compte ? Parcourez vos dépôts et leur contenu, sans rien envoyer.",
    browseCta: "Parcourir mes dépôts",
    limitLabel: "Limite :",
    limitBody: "{upload} par archive, {extract} décompressés.",
    securityLabel: "Sécurité :",
    securityBody: "chemins vérifiés, .git et liens écartés.",
    afterLabel: "Après :",
    afterBody: "aperçu, choix du dépôt, puis push.",
  },

  uploader: {
    progressLabel: "Envoi de l’archive",
    dropLabel: "Déposer une archive .rar, .zip ou .tar",
    uploading: "Envoi de l'archive… {progress}",
    keepOpen: "Ne fermez pas cet onglet.",
    dropHint: "Glissez votre archive ici, ou cliquez pour parcourir",
    chooseFile: "Choisir un fichier",
    formatsHint:
      ".rar, .zip, .tar et .tar.gz : {max} maximum ({extract} décompressés)",
    errorFormat:
      "Format non supporté : seuls les fichiers .rar, .zip, .tar et .tar.gz sont acceptés.",
    errorEmpty: "Ce fichier est vide.",
    errorTooLarge: "Archive trop volumineuse (max {max}).",
    errorHttp: "Échec de l'envoi (HTTP {status}). Réessayez.",
    errorNetwork: "Connexion perdue pendant l'envoi. Réessayez.",
    cancel: "Annuler",
  },

  about: {
    aboutTitle: "À propos de RepoDrop",
    aboutLead:
      "RepoDrop est un outil français qui importe vos archives .rar, .zip et .tar sur GitHub en un clic : extraction sécurisée, aperçu avant envoi, sans terminal ni git.",
    aboutIntro:
      "RepoDrop existe pour faire d'une archive un dépôt GitHub en quelques secondes, sans que personne ne doive installer git, cloner un dépôt ou maîtriser la ligne de commande. L'idée est simple : vous déposez une archive, vous vérifiez ce qu'elle contient, et vous poussez le code vers GitHub.",
    aboutMissionTitle: "Notre mission",
    aboutMissionBody:
      "Rendre l'import de code sur GitHub accessible à tous, quel que soit le niveau de maîtrise de git. Une archive reçue par courriel, un projet transmis par un collègue, un export de travail : autant de situations où la ligne de commande est un obstacle inutile. RepoDrop la supprime.",
    aboutSecurityTitle: "Sécurité d'abord",
    aboutSecurityBody:
      "Chaque import est isolé : extraction sandboxée, validation des chemins (anti zip-slip), plafonds de taille et de fichiers. Le jeton GitHub est chiffré dans un cookie httpOnly et jamais stocké en base. Vous gardez le contrôle jusqu'au dernier instant avec un aperçu complet avant tout envoi.",
    aboutLocalTitle: "Un outil français",
    aboutLocalBody:
      "RepoDrop est développé et maintenu en France. L'interface est disponible en 16 langues, mais l'outil et ses contenus sont conçus pour être compris et utilisés partout, sans barrière technique.",
    aboutFaqTitle: "Le mot de la fin",
    aboutFaqBody:
      "RepoDrop ne remplace pas git : il en retire la friction. Quand vous avez besoin de pousser du code sur GitHub rapidement, sans configuration, RepoDrop fait le travail, et vous gardez la liberté de continuer avec git quand vous le souhaitez.",
  },
  guides: {
    tipTitle: "Conseil pratique",
    rarTip:
      "Si le RAR est protégé ou découpé en volumes, extrayez-le d’abord sur votre ordinateur si vous faites confiance à sa source, puis créez un ZIP. Renommer l’extension ne convertit pas l’archive.",
    zipTip:
      "Si l’aperçu commence par un seul dossier, retirez-le pour placer le README et les sources à la racine. Désactivez cette option si ce dossier doit faire partie du dépôt.",
    tarTip:
      "Déposez le .tgz tel quel. Les liens symboliques et physiques ne sont pas recréés : ajoutez les fichiers réels à l’archive s’ils sont nécessaires au projet.",
    noGitTip:
      "Après l’envoi, ouvrez le lien GitHub et vérifiez la branche et les fichiers. Vous pourrez continuer à travailler avec Git sur ce dépôt sans refaire l’import.",
    newRepoTip:
      "Utilisez un nom de dépôt court et reconnaissable. Une fois l’import terminé, vérifiez que la visibilité du nouveau dépôt correspond à ce que vous vouliez.",
    uploadTip:
      "Comparez la taille compressée à la limite indiquée sur la page d’import. Retirez au préalable les fichiers générés ou volumineux dont le projet n’a pas besoin.",
    publishTip:
      "Avant de publier, retirez les fichiers `.env`, les clés et les données confidentielles. Vérifiez aussi que le README explique comment utiliser le projet.",
    review:
      "Vérifiez les fichiers extraits, choisissez le dépôt et la branche, puis confirmez le push.",
    dropFormat: "Déposez votre archive {format} sur la page d’import.",
    historyQ: "L’historique Git de l’archive est-il importé ?",
    historyA:
      "Non. Le dossier .git est ignoré. RepoDrop crée un commit à partir des fichiers de l’archive et conserve l’historique du dépôt de destination.",
    safeArchive:
      "L’extraction vérifie les chemins et applique des limites de taille et de nombre de fichiers. RepoDrop n’effectue pas d’analyse antivirus : importez uniquement des archives fiables.",
    privateQ: "Qui peut voir le code importé ?",
    privateA:
      "Sur GitHub, un dépôt public est visible par tous. Un dépôt privé est limité aux personnes autorisées. Un nouveau dépôt est privé par défaut.",
    steps: "Étapes",
    formatTitle: "Importer une archive {format} sur GitHub",
    rarIntro:
      "Importez un RAR4 ou RAR5 sans le décompresser sur votre ordinateur. Les archives RAR protégées ou en plusieurs volumes ne sont pas prises en charge.",
    zipIntro:
      "Déposez votre ZIP et vérifiez son arborescence avant l’envoi. Si tous les fichiers sont dans un seul dossier, vous pouvez retirer ce dossier racine.",
    tarIntro:
      "Déposez un fichier .tar, .tar.gz ou .tgz directement. Le serveur détecte le format et affiche les fichiers extraits avant le push.",
    noGitTitle: "Envoyer du code sur GitHub sans Git",
    noGitIntro:
      "Tout se fait dans le navigateur : connectez GitHub, déposez l’archive et choisissez une destination. RepoDrop crée le commit et effectue le push pour vous.",
    newRepoTitle: "Créer un dépôt GitHub à partir d’une archive",
    newRepoIntro:
      "Après l’aperçu, choisissez un nouveau dépôt, donnez-lui un nom et sélectionnez sa visibilité. Le dépôt est privé par défaut.",
    uploadTitle: "Téléverser du code sur GitHub",
    uploadIntro:
      "Regroupez les fichiers du projet en une seule archive. Le téléversement sur RepoDrop ne publie rien sur GitHub avant votre confirmation.",
    importTitle: "Importer du code dans un dépôt GitHub existant",
    importIntro:
      "Choisissez un dépôt où vous avez le droit de pousser. Utilisez une branche dédiée pour examiner les modifications sans toucher à la branche principale.",
    publishTitle: "Publier un projet de code sur GitHub",
    publishIntro:
      "Vérifiez le README et retirez les secrets de l’archive avant de partager le projet. Choisissez un dépôt public uniquement si tout le contenu peut être partagé.",
    prev: "Guide précédent",
    next: "Guide suivant",
    guidesTitle: "Guides",
    guidesLead:
      "Tutoriels pas à pas pour importer vos archives .rar, .zip et .tar sur GitHub, sans git ni terminal.",
    readMore: "Lire le guide",
    relatedTitle: "Guides associés",
    backToGuides: "Retour aux guides",
    searchTitle: "Rechercher dans les guides",
    searchPlaceholder: "Rechercher dans les guides…",
    searchResultsFor: "Résultats pour « {q} »",
    searchNoResults: "Aucun guide ne correspond à votre recherche.",
    searchEmpty: "Saisissez une requête pour rechercher dans les guides.",
    guideNotFound: "Guide introuvable",
  },
  footer: {
    tagline:
      "Vos archives de code, sur GitHub, en un glisser-déposer. Sans terminal, sans clone, sans configuration git.",
    productTitle: "Produit",
    home: "Accueil",
    importArchive: "Importer une archive",
    howItWorks: "Comment ça marche",
    security: "Sécurité",
    faq: "Questions fréquentes",
    formatsTitle: "Formats pris en charge",
    guaranteesTitle: "Garanties",
    guarantee1: "Jeton GitHub chiffré, jamais stocké en base",
    guarantee2: "Extraction sandboxée, chemins vérifiés",
    guarantee3: "Aperçu complet avant tout envoi",
    copyright: "© {year} RepoDrop, vos archives sur votre GitHub.",
    reserved: "Espace réservé",
  },

  repos: {
    backToList: "Retour à la liste",
    inaccessible: "Dépôt inaccessible.",
    protected: "{branch} (protégée)",
    refreshFolder: "Recharger ce dossier",
    root: "Racine",
    entries: "Éléments : {count}",
    emptyTree:
      "Ce dépôt est vide. Importez une archive pour y ajouter des fichiers.",
    selectFile: "Sélectionnez un fichier pour voir son aperçu.",
    lines: "Lignes : {count}",
    fileTooBig:
      "Ce fichier ({size}) est trop volumineux pour l’aperçu. Ouvrez-le sur GitHub.",
    binaryFile: "Fichier binaire ({size}). Pas d’aperçu texte.",
    editDetails: "Modifier le nom et la description",
    renameWarning:
      "Renommer peut casser les clones, les liens et les pages GitHub existants. Ne comptez pas sur la redirection de l’ancien nom.",
    makePublic: "Rendre public",
    makePrivate: "Rendre privé",
    publicWarning:
      "Le rendre public rend visible tout l’historique des commits.",
    privateWarning:
      "Le rendre privé retire l’accès aux personnes non autorisées.",
    dangerZone: "Zone sensible",
    deleteWarning:
      "La suppression est définitive : code, historique, tickets et wiki seront supprimés.",
    deleteRepo: "Supprimer le dépôt",
    deleteConfirm: "Saisissez {repo} pour confirmer la suppression définitive.",
    deletePermanent: "Supprimer définitivement",
    lead: "Parcourez vos dépôts, prévisualisez leurs fichiers et changez de branche avant d’importer.",
    filter: "Filtrer par nom, description ou langage…",
    sort: "Trier les dépôts",
    pushed: "Dernière activité",
    name: "Nom (A à Z)",
    size: "Taille",
    onlyMine: "Mes dépôts uniquement",
    refresh: "Actualiser",
    loadFailed: "Impossible de charger les dépôts (HTTP {status}).",
    offline: "Impossible de joindre le serveur.",
    truncated:
      "Seuls les dépôts les plus récents sont chargés. Utilisez le filtre pour affiner la liste.",
    loading: "Chargement de vos dépôts…",
    emptyFilter: "Aucun dépôt ne correspond à ce filtre.",
    empty: "Aucun dépôt accessible avec ce compte GitHub.",
    shown: "Dépôts affichés : {count} sur {total}",
    noDescription: "Sans description",
    lastPush: "Dernier envoi : {time}",
    issues: "Tickets ouverts : {count}",
    readOnly: "Lecture seule",
  },

  job: {
    pushGithub: "Pousser sur GitHub",
    tokenNote: "Cookie httpOnly chiffré (A256GCM)",
    failureTitle: "L’opération a échoué",
    reconnect: "Se reconnecter",
    tryAnother: "Réessayer avec une autre archive",
    retryReplace: "Réessayer en remplaçant tout le code",
    confirmRetry: "Remplacer tout le code de {repo} par cette archive ?",
    preview: "Aperçu de l’archive",
    previewLead: "Fichiers à pousser après les contrôles de sécurité.",
    extractedSize: "Taille décompressée",
    ignored: "Ignorés :",
    systemFiles: "Fichiers système",
    symlinks: "Liens symboliques",
    hardlinks: "Liens physiques",
    blockedPaths: "Chemins bloqués",
    largeWarning:
      "Fichiers au-dessus de {size} : {count}. GitHub risque de les refuser.",
    filters: "Filtres d’import",
    stripRoot: "Retirer le dossier racine {folder}",
    stripRootHint: "Recommandé : placer le contenu à la racine du dépôt.",
    includeModules: "Inclure node_modules",
    modulesHint:
      "Exclus par défaut : ces dossiers sont volumineux et rarement utiles dans un dépôt.",
    noFilters: "Aucun filtre disponible pour cette archive.",
    destination: "Destination",
    destinationLead: "Où envoyer ces fichiers ?",
    newRepo: "Nouveau dépôt",
    existingRepo: "Dépôt existant",
    nameHint:
      "Commencez par une lettre (A–Z) ou un chiffre. Utilisez uniquement A–Z, a–z, 0–9, ., - et _.",
    privateHint: "Réservé aux personnes autorisées",
    publicHint: "Visible par tout le monde",
    noWritableRepos:
      "Aucun dépôt avec accès en écriture. Créez un nouveau dépôt.",
    dedicatedBranch: "Créer une branche dédiée",
    existingBranchHint:
      "Laissez la branche par défaut intacte, notamment pour un dépôt partagé.",
    newBranchHint:
      "Choisissez le nom de la branche initiale au lieu du nom par défaut.",
    replaceAll: "Remplacer tout le code",
    replaceWarning:
      "Le push sera forcé. La branche cible ne contiendra que les fichiers de l’archive : tous les autres seront supprimés. Utilisez cette option uniquement si l’archive est la version complète du projet.",
    replaceConfirm:
      "Je confirme la suppression de tous les fichiers de la branche cible absents de l’archive.",
    confirmRequired:
      "Cochez la case de confirmation avant de remplacer le code.",
    advanced: "Options avancées",
    commitLabel: "Message de commit",
    commitDefault: "Import de {name} via RepoDrop",
    statusQueued: "En file d'attente",
    statusExtracting: "Extraction",
    statusReady: "Prêt à pousser",
    statusPushing: "Envoi…",
    statusDone: "Terminé",
    statusFailed: "Échec",
    extractingTitle: "Extraction en cours…",
    extractingBody:
      "Vérification des chemins, limite de taille, détection du dossier racine. Tout se passe côté serveur, dans un espace isolé.",
    pushingTitle: "Envoi vers GitHub…",
    pushingBody:
      "Création du commit et envoi des fichiers. L'onglet peut rester ouvert, on vous tient au courant.",
    doneTitle: "Import terminé !",
    doneFiles: "Fichiers importés : {count} · Branche : {branch}",
    doneCommit: "commit {sha}",
    doneCreated: "dépôt créé",
    doneOpenGithub: "Ouvrir sur GitHub",
    doneCopyLink: "Copier le lien",
    doneDownload: "Télécharger en .zip",
    doneImportAnother: "Importer une autre archive",
  },

  ui: {
    fork: "Dépôt dérivé",
    cancel: "Annuler",
    offline: "Impossible de joindre le serveur. Réessayez.",
    repoName: "Nom du dépôt",
    loading: "Chargement…",
    save: "Enregistrer",
    saved: "Modifications enregistrées.",
    copy: "Copier",
    copied: "Copié",
    copyFailed: "Le navigateur a refusé la copie.",
    description: "Description",
    visibility: "Visibilité",
    private: "Privé",
    public: "Public",
    actions: "Actions",
    files: "Fichiers",
    status: "État",
    date: "Date",
    previous: "Précédent",
    next: "Suivant",
    remove: "Supprimer",
    archived: "Archivé",
    branch: "Branche",
    confirmation: "Confirmation",
    search: "Rechercher…",
    httpError: "L’opération a échoué (HTTP {status}).",
    sending: "Envoi…",
    active: "Actif",
    inactive: "Inactif",
    all: "Tout",
    none: "Aucun",
    filesCount: "Fichiers : {count}",
    downloadFormat: "Télécharger en .{format}",
    clear: "Effacer",
    success: "Réussi",
    failed: "Échec",
  },

  errors: {
    BRANCH_EXISTS: "Cette branche existe déjà. Choisissez un autre nom.",
    DELETE_SCOPE_MISSING:
      "Dépôt introuvable ou autorisation delete_repo manquante. Vérifiez le dépôt ou reconnectez-vous pour autoriser la suppression.",
    ENCRYPTED:
      "Cette archive est protégée par un mot de passe, ce qui n'est pas supporté pour l'instant.",
    TOO_MANY_FILES: "Trop de fichiers dans l'archive (limite atteinte).",
    TOO_BIG:
      "Le contenu décompressé dépasse la taille autorisée. Réduisez l'archive (node_modules ?).",
    EMPTY: "Cette archive ne contient aucun fichier exploitable.",
    CORRUPT:
      "Archive illisible ou corrompue. Vérifiez le fichier puis réessayez.",
    UNSUPPORTED:
      "Format non pris en charge (méthode de compression ou variante d'archive inconnue).",
    VOLUME:
      "Les archives RAR multi-volumes (.part1.rar, .part2.rar…) ne sont pas supportées.",
    UNSAFE_PATHS:
      "L'archive contient des chemins de fichiers dangereux (traversal) et a été refusée.",
    PATH_LIMITS:
      "Un chemin de fichier dépasse les limites autorisées (profondeur ou longueur).",
    TIMEOUT: "L'extraction a pris trop de temps et a été interrompue.",
    RATE_LIMITED: "Trop de requêtes. Patientez un instant puis réessayez.",
    NOT_FOUND: "Ressource introuvable.",
    FORBIDDEN:
      "Vous n'avez pas les droits d'écriture sur ce dépôt (ou le jeton GitHub n'a pas le bon scope).",
    UNAUTHORIZED:
      "Votre session GitHub a expiré ou a été révoquée. Déconnectez-vous puis reconnectez-vous pour continuer.",
    REPO_EXISTS: "Un dépôt porte déjà ce nom sur votre compte.",
    NAME_INVALID: "Nom de dépôt ou de branche invalide.",
    NO_CHANGES:
      "Rien à pousser : les fichiers correspondent déjà au dépôt destination.",
    CONFLICT:
      "Le dépôt destination a changé entre-temps. Réessayez, poussez sur une branche dédiée, ou relancez en mode « Remplacer tout le code » pour écraser la branche avec le contenu de l'archive.",
    SCOPE_MISSING:
      "GitHub refuse la modification des fichiers de workflow (.github/workflows/…) : le jeton n'a pas le scope « workflow ». Déconnectez-vous puis reconnectez-vous pour l'accorder.",
    GIT_FAILED: "Le push vers GitHub a échoué.",
    INTERRUPTED: "Le traitement a été interrompu (redémarrage du serveur).",
    BAD_PATH: "Chemin de fichier invalide.",
    CONFIRM_MISMATCH:
      "La confirmation ne correspond pas au nom du dépôt : rien n'a été supprimé.",
    ARCHIVE_TOO_BIG:
      "Ce dépôt est trop volumineux pour être téléchargé en une archive.",
    INTERNAL: "Erreur interne inattendue. Réessayez dans un instant.",
    AUTH_REQUIRED: "Authentification requise.",
    INVALID_REQUEST: "Requête invalide. Vérifiez les valeurs saisies.",
    JOB_NOT_READY:
      "Cet import n’est pas prêt. Actualisez la page avant de réessayer.",
    MISSING_FILE: "Aucune archive reçue. Sélectionnez un fichier et réessayez.",
    UPLOAD_TOO_BIG: "Archive trop volumineuse (maximum {max}).",
    STAFF_DENIED: "Ce compte n’a pas accès à cet espace.",
    STAFF_LOCKED: "Déverrouillez le panel staff pour continuer.",
    WRONG_PASSWORD: "Mot de passe incorrect.",
    PASSWORD_TOO_SHORT: "Le mot de passe doit contenir au moins 8 caractères.",
    STAFF_RATE_LIMITED: "Trop de tentatives. Réessayez dans {delay}.",
    DISCORD_UNCONFIGURED:
      "Enregistrez d’abord un jeton ou une URL de webhook Discord.",
    DISCORD_FAILED:
      "L’action Discord a échoué. Vérifiez le jeton ou le webhook et les droits du canal.",
    INVALID_CHANNEL:
      "L’identifiant du canal doit contenir uniquement des chiffres.",
    INVALID_PROBE: "L’URL de sonde doit être une adresse HTTP ou HTTPS valide.",
  },

  staff: {
    title: "Panel staff",
    lead: "Activité des imports, bot Discord et état du service.",
    activity: "Activité",
    security: "Sécurité",
    system: "Système",
    restricted: "Accès restreint",
    locked: "Panel verrouillé",
    lockedLead: "Saisissez le mot de passe pour accéder au panel staff.",
    unlock: "Déverrouiller",
    attemptLimit:
      "Après 6 tentatives infructueuses, l’accès est suspendu 15 minutes.",
    panelPassword: "Mot de passe du panel",
    passwordLead:
      "Protège le panel en plus de la liste des comptes autorisés. Le mot de passe est demandé à chaque nouvelle session et n’est jamais stocké en clair.",
    source: "Origine",
    sourcePanel: "Défini dans ce panel",
    sourceEnv: "Variable d’environnement",
    updated: "Dernière modification",
    currentPassword: "Mot de passe actuel",
    newPassword: "Nouveau mot de passe",
    passwordMismatch: "Les deux mots de passe ne correspondent pas.",
    removePassword: "Supprimer le mot de passe",
    passwordRemoved: "Mot de passe supprimé.",
    session: "Session en cours",
    sessionLead:
      "Le déverrouillage ne vaut que pour cette session, pendant 7 jours au maximum. Verrouillez le panel ou déconnectez-vous sur un poste partagé.",
    lock: "Verrouiller maintenant",
    noLock: "Aucun mot de passe n’est défini. Le verrouillage n’a pas d’effet.",
    diagnostics: "Détails techniques",
  },

  activity: {
    push: "Push",
    upload: "Téléversement",
    settings: "Réglages",
    successfulPushes: "Push réussis",
    activeUsers: "Utilisateurs actifs",
    received: "Archives reçues",
    failedPushes: "Push en échec",
    lastDay: "Sur les dernières 24 h : {count}",
    inLastDay: "Sur les dernières 24 h",
    sinceStart: "Depuis l’installation",
    noPush: "Aucun push",
    search: "Rechercher un compte, un dépôt ou un fichier…",
    users: "Tous les utilisateurs",
    autoRefresh: "Actualisation automatique",
    export: "Exporter cette page en CSV",
    events: "Événements : {count}",
    empty:
      "Aucun événement pour ces filtres. Les push apparaîtront après le premier import.",
  },

  system: {
    uptime: "Disponibilité du site",
    uptimeLead:
      "Chaque barre représente une sonde Discord. Les relevés sont conservés 7 jours.",
    uptime24: "Disponibilité sur 24 h",
    latency: "Latence",
    averageLatency: "Latence moyenne",
    probes: "Sondes réussies / total",
    empty:
      "Aucune sonde. Activez le bot Discord ou lancez un ping depuis l’onglet Discord.",
    configuration: "Configuration",
    configLead: "Valeurs chargées au démarrage du serveur.",
    publicUrl: "URL publique",
    archiveLimits: "Limites des archives",
    maxFiles: "Nombre maximal de fichiers",
    quotas: "Limites horaires",
    quotaValues: "Push : {pushes} · téléversements : {uploads}",
    workDir: "Dossier de travail",
    sessionSecret: "Secret de session",
    configured: "Défini",
    notConfigured: "Non configuré",
    staffAccounts: "Comptes staff",
    allDev: "Tous les comptes (mode dev)",
    devWarning: "Mode développement actif. Désactivez DEV_AUTH en production.",
  },

  discord: {
    monitorIssue: "Le moniteur Discord a rencontré un problème.",
    gatewayConnected: "Bot connecté à Discord",
    title: "Bot Discord",
    lead: "Collez un jeton de bot ou une URL de webhook Discord. La valeur est chiffrée et ne sera plus affichée.",
    secretWarning:
      "SESSION_SECRET n’est pas défini. Configurez-le côté serveur pour que le jeton reste utilisable après un redémarrage.",
    token: "Jeton du bot ou URL de webhook",
    keepToken: "Laissez vide pour conserver la valeur",
    showToken: "Afficher la saisie",
    hideToken: "Masquer la saisie",
    removeToken: "Supprimer le jeton enregistré",
    tokenRemoved: "Jeton supprimé. Le bot est arrêté.",
    channelId: "Identifiant du canal",
    channelHint:
      "Activez le mode développeur dans Discord, puis copiez l’identifiant du canal.",
    webhookHint: "L’URL du webhook désigne déjà le canal.",
    interval: "Intervalle entre les sondes (min)",
    heartbeat: "Ping périodique",
    heartbeatHint: "Publier le résultat de chaque sonde",
    notifyPush: "Annoncer les push",
    notifyPushHint: "Indiquer qui a poussé, où et quand",
    alertDown: "Alerter en cas de panne",
    alertHint: "Envoyer un message avec la mention configurée",
    mention: "Mention en cas de panne",
    mentionHint: "Par exemple @here ou <@&1234567890> pour un rôle.",
    probeUrl: "URL de sonde (avancé)",
    defaultProbe: "URL utilisée actuellement : {url}",
    enable: "Activer le bot",
    status: "État du bot",
    running: "Moniteur actif",
    stopped: "Arrêté",
    webhookMode: "Mode webhook",
    botMode: "Mode bot",
    nextPing: "Prochaine sonde",
    lastPing: "Dernière sonde",
    messagesSent: "Messages envoyés",
    startedAt: "Démarré : {date}",
    testToken: "Tester le jeton",
    tokenValid: "Jeton valide",
    testWebhook: "Pour vérifier le webhook, envoyez un message de test.",
    sendTest: "Envoyer un message de test",
    testSent: "Message de test envoyé.",
    pingNow: "Lancer une sonde",
    reachable: "Le site répond.",
    unreachable: "Le site ne répond pas.",
    sent: "Message envoyé sur Discord.",
    notSent: "Aucun message envoyé sur Discord.",
    start: "Démarrer",
    stop: "Arrêter",
    setup: "Configurer Discord",
    setupBot:
      "Dans le portail développeurs Discord, créez une application et un bot. Copiez le jeton et autorisez l’envoi de messages dans le canal.",
    setupChannel:
      "Invitez le bot et saisissez l’identifiant du canal. Avec un webhook, collez simplement son URL.",
    setupVerify:
      "Enregistrez les réglages, puis envoyez un message de test pour vérifier le canal.",
  },

  errorPage: {
    title: "Impossible d’afficher cette page",
    body: "Une erreur est survenue. Réessayez ou retournez à l’accueil.",
    retry: "Réessayer",
  },

  notFound: {
    title: "Page introuvable",
    body: "Cette page n’existe pas ou l’import a expiré. Revenez à l’accueil pour continuer.",
    back: "Retour à l'accueil",
  },
} as const;
