import { CookieSettingsButton } from '../components/CookieNotice.jsx';
// Páginas legales en francés. Deben decir lo mismo que las de Legal.jsx (español), que prevalecen.
import { SITE } from '../config/site.js';
import { PLANS_ENABLED } from '../config/plans.js';

const Mail = () => <b>{SITE.contactEmail}</b>;
const n = (k) => k + (PLANS_ENABLED ? 1 : 0);
const Report = () => <a href="/fr/report/">Signaler un contenu</a>;

function Terms() {
  return <>
    <p>Ces conditions régissent l’utilisation de {SITE.name} ({SITE.url}), exploité par {SITE.operator} depuis le {SITE.country.fr}. En entrant sur le site, vous les acceptez ; si vous n’êtes pas d’accord, ne l’utilisez pas.</p>
    <h2>1. Adultes uniquement</h2>
    <p>Le site est exclusivement réservé aux personnes de 18 ans ou plus, ou ayant l’âge de la majorité fixé par la loi de leur lieu de résidence s’il est plus élevé. L’accès est interdit aux mineurs. Si regarder des contenus pour adultes est interdit là où vous êtes, n’entrez pas. Il vous appartient d’empêcher les mineurs d’accéder au site depuis votre appareil.</p>
    <h2>2. Ce qu’est {SITE.name}</h2>
    <p>{SITE.name} est un annuaire qui affiche des widgets, des bannières et des liens affiliés fournis par des programmes tiers (comme Stripcash/Stripchat, CrakRevenue et TubeProfit). {SITE.name} ne produit, n’héberge, ne diffuse ni ne stocke de vidéos, d’images ou de diffusions en direct : tous ces contenus proviennent des serveurs de chaque fournisseur, selon ses propres conditions, règles et vérifications.</p>
    <h2>3. Liens affiliés et sponsors</h2>
    <p>Certains liens et widgets sont affiliés : si vous vous inscrivez ou achetez sur un site tiers, {SITE.name} peut recevoir une commission, sans frais supplémentaires pour vous. Tout paiement, abonnement ou remboursement se règle directement avec ce tiers. Les emplacements portant la mention « Sponsor » sont des publicités payées par des tiers ; {SITE.name} ne contrôle ni leurs sites ni leurs produits.</p>
    {PLANS_ENABLED && <>
      <h2>4. Formules Premium et paiements</h2>
      <p>{SITE.name} propose des formules Premium facultatives (1 semaine pour 29 MXN, 1 mois pour 49 MXN ou 6 mois pour 200 MXN) aux comptes inscrits. Elles se paient au Mexique, par virement bancaire SPEI ou par dépôt en espèces chez OXXO, sur le compte indiqué à la page des formules (en anglais et en espagnol), avec la référence fournie. {SITE.name} ne demande ni ne conserve jamais de données de carte. L’accès est activé une fois le dépôt confirmé, en général le jour même. Chaque formule est un paiement unique, sans renouvellement automatique, et l’accès dure le temps de la période payée. Si nous ne pouvons pas identifier ou confirmer un paiement, nous le remboursons sur le compte d’origine. Pour toute question ou demande de remboursement, écrivez à <Mail />.</p>
    </>}
    <h2>{n(4)}. Votre compte</h2>
    <p>Certaines sections, comme « Vidéos », nécessitent un compte {SITE.name} gratuit. En le créant, vous confirmez à nouveau que vous êtes majeur(e). Il vous appartient de garder votre mot de passe secret et de ne pas partager le compte. Nous pouvons suspendre ou supprimer les comptes qui enfreignent ces conditions. Vous pouvez supprimer votre compte quand vous le souhaitez depuis « Mon compte ». Votre compte {SITE.name} est distinct de ceux que vous ouvrez sur des sites tiers.</p>
    <h2>{n(5)}. Utilisation acceptable</h2>
    <p>Vous ne pouvez pas utiliser le site à des fins illégales, tenter d’en contourner la sécurité, en extraire le contenu de façon automatisée ni aider des mineurs à y accéder. {SITE.name} applique une tolérance zéro envers les contenus d’abus sexuels sur mineurs et les contenus non consentis ; signalez tout cas ici : <Report />.</p>
    <h2>{n(6)}. Absence de garantie et limitation de responsabilité</h2>
    <p>Le site est fourni « en l’état ». {SITE.name} ne contrôle ni ne garantit le contenu, la disponibilité ou les pratiques des sites tiers et n’est pas responsable des dommages résultant de leur utilisation, dans la mesure permise par la loi applicable.</p>
    <h2>{n(7)}. Modifications</h2>
    <p>Nous pouvons modifier ces conditions ; la version en vigueur est celle publiée sur cette page. Cette page est une traduction : en cas de différence avec la version espagnole, cette dernière prévaut.</p>
    <h2>{n(8)}. Contact</h2>
    <p>Questions sur ces conditions : <Mail />. Si possible, écrivez en anglais ou en espagnol.</p>
  </>;
}

function Privacy() {
  return <>
    <p>{SITE.operator} est responsable des données générées par votre utilisation de {SITE.name}. Contact : <Mail />. Cette page est une traduction : en cas de différence avec la version espagnole, cette dernière prévaut.</p>
    <h2>Ce que nous conservons</h2>
    <p>{SITE.name} enregistre dans votre navigateur (stockage local) la date à laquelle vous avez confirmé être majeur(e), pour ne pas vous le redemander pendant {SITE.ageGateDays} jours, ainsi que votre choix sur les cookies de mesure d’audience. Vous pouvez les supprimer en effaçant les données de ce site dans votre navigateur.</p>
    <p>Si vous arrivez depuis une publicité, nous gardons uniquement pendant votre visite (stockage de session) le nom de la campagne et un identifiant de clic anonyme fourni par la régie, pour savoir quelle publicité a fonctionné. Nous ne chargeons ni pixels ni cookies de régies publicitaires.</p>
    <h2>Comptage des visites sans cookies</h2>
    <p>Pour savoir combien de visites reçoit le site, chaque page vue ajoute une unité à des compteurs quotidiens anonymes dans notre base de données (Google Firebase) : nombre de pages vues et de visites, section consultée, site d’où vous venez (par exemple, un moteur de recherche ou un réseau social), utilisation d’un téléphone ou d’un ordinateur, et langue. Ce comptage n’utilise pas de cookies, n’enregistre ni adresse IP ni identifiant, et ne permet ni de savoir qui vous êtes ni de suivre vos visites. Votre navigateur garde seulement un repère, tant que l’onglet est ouvert, pour ne pas compter deux fois la même visite.</p>
    <h2>Mesure des visites (Google Analytics)</h2>
    <p>Uniquement si vous cliquez sur « Accepter » dans l’avis sur les cookies, nous utilisons Google Analytics 4, de Google LLC, pour compter les visites de façon agrégée : combien de personnes viennent, depuis quel site ou moteur de recherche, quelles pages elles voient, leur pays ou ville approximatifs, le type d’appareil et si elles s’abonnent à la newsletter. Google Analytics utilise des cookies (comme _ga) et ne conserve pas votre adresse IP complète. Nous désactivons les signaux Google et la personnalisation des annonces, et nous n’envoyons jamais votre e-mail ni aucune donnée qui vous identifie. Si vous n’acceptez pas, rien de Google Analytics n’est chargé. Les données sont conservées selon les réglages de conservation de Google Analytics (14 mois maximum) et Google les traite selon ses <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">règles de confidentialité</a>.</p>
    <p><CookieSettingsButton lang="fr" /></p>
    <h2>Votre compte</h2>
    <p>Pour voir la section des vidéos, nous vous demandons un compte gratuit. Si vous vous inscrivez, nous conservons votre adresse e-mail, les dates de votre inscription et de votre dernière connexion et, si vous utilisez Google, le nom et la photo de votre profil Google. Nous ne voyons jamais votre mot de passe : il est géré par Firebase Authentication, un service de Google LLC qui stocke les données sur des serveurs aux États-Unis et dans d’autres pays. Nous utilisons ces données uniquement pour vous donner accès, vous envoyer le lien de réinitialisation du mot de passe et, si nécessaire, vous contacter au sujet de votre compte. Nous ne les vendons pas et ne les partageons pas avec les programmes d’affiliation.</p>
    <p>Nous les conservons tant que vous avez le compte. Vous pouvez le supprimer vous-même à tout moment depuis « Mon compte » › « Supprimer mon compte », ou nous le demander par e-mail.</p>
    <h2>Newsletter par e-mail</h2>
    <p>Si vous vous abonnez à la newsletter, nous conservons votre adresse e-mail, la langue, la page depuis laquelle vous vous êtes abonné(e) et la date. Nous ne le faisons que si vous cochez la case confirmant que vous êtes majeur(e) et que vous acceptez de recevoir des e-mails (votre consentement exprès). Nous les utilisons uniquement pour vous envoyer les nouveautés de {SITE.name}, un e-mail par semaine maximum, et pour compter les abonnés. Nous ne les vendons pas et ne les partageons pas avec les programmes d’affiliation. Elles sont stockées dans Cloud Firestore, un service de Google LLC dont les serveurs se trouvent aux États-Unis et dans d’autres pays.</p>
    <p>Vous pouvez vous désabonner à tout moment avec le lien « Se désabonner » affiché lors de l’abonnement et dans chaque e-mail, ou en écrivant à <Mail />. Nous supprimons alors votre e-mail de la liste ; nous gardons seulement un décompte anonyme des désabonnements, sans aucune donnée vous concernant.</p>
    <p>L’hébergeur enregistre des données techniques, comme votre adresse IP et votre navigateur, pour délivrer les pages et les protéger contre les abus, selon ses propres règles.</p>
    {PLANS_ENABLED && <p>Si vous achetez une formule Premium, nous conservons votre commande (formule, montant, référence, mode de paiement, clé de suivi ou numéro de reçu et photo du reçu que vous envoyez) pour confirmer le dépôt et activer votre accès. Seul l’administrateur la voit. Nous la conservons tant que vous avez un compte et aussi longtemps que la loi fiscale l’exige.</p>}
    <h2>Ce que conservent les tiers</h2>
    <p>Les widgets, bannières et liens affiliés se chargent depuis les serveurs de chaque programme (Stripchat/Stripcash, CrakRevenue, TubeProfit ou autres). Ces tiers peuvent utiliser des cookies et des technologies similaires pour mesurer les visites, attribuer les commissions et afficher les contenus. L’usage qu’ils font de vos données est régi par leurs propres politiques de confidentialité, que nous vous recommandons de lire avant de vous inscrire chez eux.</p>
    <h2>Vos droits</h2>
    <p>Vous pouvez exercer vos droits d’accès, de rectification, de suppression et d’opposition (ARCO en droit mexicain), ou les droits équivalents dans votre pays, en écrivant à <Mail />. Si vous n’avez pas de compte et n’êtes pas abonné(e) à la newsletter, nous ne détenons aucune information liée à vous.</p>
    <h2>Mineurs</h2>
    <p>Le site ne s’adresse pas aux mineurs et ne collecte pas sciemment de données de mineurs.</p>
  </>;
}

function Statement2257() {
  return <>
    <p>{SITE.name} n’est ni producteur primaire ni producteur secondaire (au sens du 18 U.S.C. § 2257 et du 28 C.F.R. Part 75) d’aucun contenu visuel sexuellement explicite. Le site ne produit, n’héberge ni ne stocke ce type de contenu : il affiche seulement des widgets et des liens fournis directement par des programmes d’affiliation tiers depuis leurs propres serveurs.</p>
    <p>Les registres exigés par la loi sur l’âge et l’identité des personnes qui apparaissent dans ces contenus sont tenus par chaque producteur ou plateforme d’origine. Consultez la déclaration 2257 publiée sur le site de chaque fournisseur.</p>
    <p>Toutes les personnes qui apparaissent dans les contenus des programmes liés doivent avoir plus de 18 ans au moment de la production ou de la diffusion, selon les règles de ces programmes. Si vous trouvez quelque chose qui pourrait enfreindre cette exigence, signalez-le immédiatement ici : <Report /> ; nous retirerons le widget ou le lien pendant l’examen.</p>
  </>;
}

function ReportPage() {
  return <>
    <h2>Mineurs ou contenus non consentis</h2>
    <p>Si vous voyez quelque chose qui pourrait impliquer un mineur ou un contenu diffusé sans consentement, écrivez à <Mail /> avec l’adresse de la page et une description. Nous retirerons immédiatement le widget ou le lien pendant l’examen et préviendrons le programme d’affiliation concerné.</p>
    <p>Vous pouvez aussi le signaler directement aux autorités : en France, sur <a href="https://www.internet-signalement.gouv.fr/" target="_blank" rel="noopener noreferrer">PHAROS</a> ; ailleurs, sur la <a href="https://report.cybertip.org/" target="_blank" rel="noopener noreferrer">CyberTipline du NCMEC</a> ou auprès de la <a href="https://www.inhope.org/EN" target="_blank" rel="noopener noreferrer">ligne INHOPE</a> de votre pays.</p>
    <h2>Droits d’auteur (DMCA)</h2>
    <p>{SITE.name} n’héberge ni vidéos ni images ; les contenus proviennent des serveurs de chaque fournisseur, qui est le seul à pouvoir les retirer à la source. Si vous estimez malgré tout qu’un widget ou un lien de ce site porte atteinte à vos droits, envoyez à <Mail /> :</p>
    <ul>
      <li>votre nom et vos coordonnées ;</li>
      <li>l’œuvre protégée et l’adresse exacte où elle apparaît sur {SITE.name} ;</li>
      <li>une déclaration de bonne foi indiquant que l’utilisation n’est pas autorisée, et une déclaration, sous peine de parjure, indiquant que les informations sont exactes et que vous êtes le titulaire des droits ou agissez en son nom ;</li>
      <li>votre signature manuscrite ou électronique.</li>
    </ul>
    <p>Nous retirerons ou désactiverons l’élément dès réception d’une notification complète.</p>
  </>;
}

export const BODIES_FR = { terminos: Terms, privacidad: Privacy, '2257': Statement2257, reportar: ReportPage };
