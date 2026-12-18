/**
 * Verdieping voor de uitslagmails van de scans: waarom iets gebeurt, kleine
 * opties om te proberen en waar je verder kunt lezen. Puur data, geen imports,
 * zodat zowel de site als de mailfunctie in /api het kan gebruiken.
 *
 * Inhoud komt uit het coachbrein (gewoon-anders-companion/prompt): vooral
 * 04 (begripslaag), 06a/06b (playbooks), 03 (business-motor) en 08 (veiligheid).
 * Uitgangspunten daaruit: hooguit drie suggesties tegelijk, één verandering per
 * keer, en alles als aanbod, niet als opdracht.
 */

export type Experiment = { doe: string; waarom: string };
export type Leeslink = { titel: string; href: string };

export type Verdieping = {
  /** Wat er onder dit patroon zit, in gewone woorden */
  waarom: string;
  /** Drie kleine opties; de eerste is de lichtste */
  experimenten: Experiment[];
  /** Wat je juist niet nodig hebt, of een vraag om bij stil te staan */
  nietDoen?: string;
  /** Bij een lage score: wat je vasthoudt */
  behoud: string;
  lees: Leeslink[];
  werkblad?: { titel: string; href: string; zin: string };
};

const A = (slug: string) => `/informatie/${slug}`;

/* ---------------------------------------------------------------------- */
/* Ondernemers-energiescan, per gebied (= pijler van Het Anders Fundament) */
/* ---------------------------------------------------------------------- */

export const energiescanVerdieping: Record<number, Verdieping> = {
  1: {
    waarom:
      "Starten, kiezen waar je begint, onthouden waar je was en schakelen: bij veel breinen gaat dat niet slechter, wel wisselvalliger. Het hangt af van interesse, urgentie en energie. Daarom weet je precies wat je moet doen en lukt het toch niet. Dat gat tussen weten en doen heeft niets met discipline te maken. Gaat het vooral mis bij je eigen taken? Dan valt er vaak een slot zodra iets een eis wordt, ook als je die eis jezelf oplegt.",
    experimenten: [
      {
        doe: "Maak de eerste stap belachelijk klein, bijvoorbeeld alleen het bestand openen en de titel erin zetten.",
        waarom: "De drempel zit vooraan, niet in het werk zelf.",
      },
      {
        doe: "Zet je afspraken bij elkaar op één dag en houd na elk gesprek een blok leeg.",
        waarom: "Schakelen is duur. Zo houd je hele blokken over voor een brein dat het liefst in één spoor werkt.",
      },
      {
        doe: "Ligt iets al weken stil? Bedenk vier manieren om eraan te beginnen en kies er twee. Of haal het twee weken helemaal van je lijst.",
        waarom: "Een echte keuze haalt de eis eraf, en daarmee vaak ook het slot.",
      },
    ],
    nietDoen:
      "Wat je hiervoor niet nodig hebt: meer discipline of een strakkere planning. Daarmee zit het slot vaak alleen maar vaster.",
    behoud:
      "Weet je waarom starten en schakelen je goed afgaan? Schrijf dat eens op. Dan kun je erop terugvallen als het drukker wordt.",
    lees: [
      { titel: "Executive functies en ondernemerschap: waarom plannen zo zwaar voelt", href: A("executive-functies-en-ondernemerschap") },
      { titel: "Waarom je je eigen deadlines uitstelt", href: A("demand-avoidance-uitstellen-eigen-deadlines") },
    ],
  },

  2: {
    waarom:
      "Hier stapelen drie dingen zich op. Er komt meer binnen dan je kunt verwerken op de snelheid waarop het binnenkomt. In gesprekken pas je je vaak ongemerkt aan, dus van buiten doe je één taak en van binnen twee. En het signaal dat je leeg raakt, komt laat: je merkt niet dát je leegloopt, je merkt dat je ineens niet meer kunt. Daarom kost ook een goed gesprek veel. Het gaat niet om hoe het ging, maar om hoeveel er binnenkwam.",
    experimenten: [
      {
        doe: "Schrijf twee weken lang na elk gesprek drie dingen op: het kanaal, hoe lang het duurde en hoe lang je daarna leeg was.",
        waarom: "Zolang je lijf het signaal te laat geeft, werkt meten beter dan voelen.",
      },
      {
        doe: "Zet na je volgende klantgesprek van tevoren 45 minuten leeg in je agenda, zonder scherm.",
        waarom: "Dan duurt het gesprek geen uur maar anderhalf. Wie herstel niet inplant, plant werk in dat er niet is.",
      },
      {
        doe: "Doe deze week één gesprek per telefoon of mail in plaats van per video.",
        waarom: "Geen gezicht hoeven lezen scheelt vaak meer dan je verwacht. Welk kanaal je kiest, is gewoon een keuze voor je bedrijf.",
      },
    ],
    nietDoen:
      "Wat je hiervoor niet nodig hebt: beter leren luisteren naar je lichaam. Dat signaal komt nu eenmaal laat. Rekenen werkt beter dan voelen.",
    behoud:
      "Plan wat je helpt om op te laden net zo vast in als een klantafspraak. Wie herstel niet inplant, plant werk in dat er niet is.",
    lees: [{ titel: "Onzichtbare uitputting: waarom een goed klantgesprek je dagen kost", href: A("onzichtbare-uitputting-klantgesprek") }],
    werkblad: { titel: "Mijn week, mijn brein", href: "/downloads/mijn-week-mijn-brein", zin: "Om een week lang bij te houden wat je werk je kost." },
  },

  3: {
    waarom:
      "De meeste planningsmethodes zijn gemaakt door mensen bij wie het bijhouden vanzelf gaat. Juist dat onderhoud, zoals opschonen, sorteren en terugkijken, kost jouw brein veel. Een nieuw systeem opzetten geeft energie, het daarna gebruiken niet. Zo krijg je steeds een nieuw systeem met dezelfde chaos erin. Bovendien gaan planningen uit van vijf gelijke dagen, terwijl jij in pieken en dalen werkt.",
    experimenten: [
      {
        doe: "Kijk een week terug in plaats van vooruit: schrijf per dag vijf regels op over wat je deed en hoe dat achteraf voelde.",
        waarom: "Dan bouw je op patronen die er al zijn. Die zie je zelf meestal pas als ze op papier staan.",
      },
      {
        doe: "Zet alles op één plek: een vel papier of een whiteboard, in plaats van acht tabbladen en drie apps.",
        waarom: "Wat in je hoofd zit, kost energie. Wat op papier staat, niet.",
      },
      {
        doe: "Neem één beslissing die je daarna nooit meer hoeft te nemen, bijvoorbeeld geen klantgesprekken op maandag.",
        waarom: "Zo'n vaste regel vraagt geen onderhoud. Hij werkt ook op een dag dat je niks kunt.",
      },
    ],
    nietDoen:
      "Wat je hiervoor niet nodig hebt: nog een planner of app. Vraag bij elk systeem eerst wat ervan overblijft op een dag dat je niks kunt.",
    behoud: "Wat je nu hebt, werkt. Verander het niet alleen omdat er iets nieuws langskomt.",
    lees: [{ titel: "Werken in pieken, niet in een rechte lijn", href: A("werken-in-pieken-niet-in-een-rechte-lijn") }],
    werkblad: { titel: "Mijn week, mijn brein", href: "/downloads/mijn-week-mijn-brein", zin: "Om je eigen patroon op papier te zien." },
  },

  4: {
    waarom:
      "Een prijs noemen of nee zeggen voelt vaak niet als een gewone zin, maar als iets dat de relatie kan breken. Die reactie is sneller dan je denken, dus het ja is er al voordat je hebt nagedacht. Vaak voel je pas een uur later dat het te veel was. Daarom werkt het beter als je grens al vastligt voordat het gesprek begint. Een te lage prijs is bovendien geen geldprobleem maar een energieprobleem: je hebt dan meer klanten nodig, dus meer contact, terwijl je juist ruimte nodig hebt om te herstellen.",
    experimenten: [
      {
        doe: "Leg één uitstelzin klaar, bijvoorbeeld: \"Dat valt buiten wat we hebben afgesproken. Ik kijk er vanmiddag naar en laat je weten wat het kost.\"",
        waarom: "Uitstel geeft je de tijd die je op het moment zelf niet hebt. Pas daarna komt er een eerlijk antwoord.",
      },
      {
        doe: "Schrijf vandaag het bedrag op waarvan je weet dat het klopt. Je hoeft het nog nergens heen te sturen.",
        waarom: "Dan hoef je het in het gesprek niet meer te bedenken, alleen voor te lezen.",
      },
      {
        doe: "Zet in je volgende mail: \"Ik reageer op werkdagen binnen 24 uur.\"",
        waarom: "Dan is niet direct antwoorden geen persoonlijke keuze meer, maar een afspraak.",
      },
    ],
    nietDoen:
      "Begin bij je volgende klant, niet bij een lopende samenwerking. En wacht niet tot je voelt waar je grens ligt, want dat gevoel komt meestal pas achteraf.",
    behoud:
      "Je bewaakt je grenzen goed. Schrijf ze eens op, dan heb je ze klaar als een klant er toch aan trekt.",
    lees: [
      { titel: "Een eerlijke prijs vragen zonder dat het je dagen kost", href: A("eerlijke-prijs-vragen-zonder-dat-het-je-dagen-kost") },
      { titel: "Nee zeggen tegen een klant zonder de relatie te breken", href: A("nee-zeggen-zonder-relatie-te-breken") },
    ],
    werkblad: { titel: "Het Prijzen-spiekbriefje", href: "/downloads/prijzen-spiekbriefje", zin: "Vijf zinnen voor je volgende prijsgesprek." },
  },

  5: {
    waarom:
      "Groeien is een keuze, geen verplichting. Groter worden is één route, hoger in plaats van groter een andere, en bewust klein en winstgevend blijven ook. Veel ondernemers jagen op een doel dat ze nooit zelf hebben gekozen. Ze voelen zich dan mislukt omdat ze een race niet winnen waar ze niet aan wilden meedoen. Kiezen is extra zwaar als je aandacht één spoor tegelijk volgt, want dan voelt elke optie als een heel leven.",
    experimenten: [
      {
        doe: "Maak twee kolommen op één vel. Links wat je hebt ingericht omdat het zo hoorde, rechts wat je hebt ingericht omdat het voor jou werkt.",
        waarom: "Dan zie je wat van jou is en wat je hebt overgenomen. De rechterkolom is vaak langer dan je denkt.",
      },
      {
        doe: "Zet je laatste klanten op een rij met wat ze betaalden, hoeveel uur erin zat en een plus of min voor hoe je je na het contact voelde.",
        waarom: "Dat rijtje laat zien welk werk bij je past. Het werkt als een snoeischaar.",
      },
      {
        doe: "Stel jezelf de vraag: als je over drie jaar precies dit bedrijf hebt, met 30 procent meer marge en een vierdaagse werkweek, is dat dan goed genoeg?",
        waarom: "Is het antwoord ja, dan was dat groeidoel waarschijnlijk niet van jou.",
      },
    ],
    nietDoen:
      "Twijfel je tussen richtingen? Kies er één voor negentig dagen, met een datum waarop je terugkijkt. En neem geen groot besluit vlak na een piek of een dal.",
    behoud: "Je richting klopt. Kijk er af en toe naar, zeker als iemand je vertelt dat je moet groeien.",
    lees: [{ titel: "Het Anders Fundament: hoe ik met je richting werk", href: "/werkwijze" }],
  },
};

/** Eén keer, rustig, alleen bij een hoge score op Je energie. (08 §8.4, 06a §6.3) */
export const energieZorgNoot =
  "Gaat dit al maanden zo, en duurt herstellen steeds langer? Dan is het misschien zwaarder dan werkdruk. Ik zou het fijn vinden als je dat ook een keer met je huisarts bespreekt.";

/* ---------------------------------------------------------------------- */
/* Masking-check, per soort situatie                                       */
/* ---------------------------------------------------------------------- */

/** Wat masking is, voor alle contexten. (04 §4.2 Masking) */
export const maskingKader = {
  wat: "Masking is wegstoppen wat je voelt of nodig hebt, en laten zien wat je denkt dat de ander wil zien. Van buiten doe je één taak, van binnen twee. De rekening komt later: je energie loopt sneller leeg, je prijs blijft te laag en je trekt klanten aan die passen bij de versie die je laat zien.",
  doel: "Het doel is niet om ineens overal jezelf te zijn. Vaak zit de winst in de vorm, niet in de persoon. Het gaat om een bedrijf waarin het minder hoeft.",
  lees: { titel: "Masking in het ondernemen", href: "/themas/masking" } as Leeslink,
};

export const maskingVerdieping: Record<string, Verdieping> = {
  Klantcontact: {
    waarom:
      "In klantgesprekken pas je je toon, tempo en woordkeus aan, soms zo precies dat je eigen toon even weg is. Oogcontact doseren en een toon kiezen gaan bewust, de hele tijd. Daarom kost een gesprek van een uur vaak ook voorbereiding vooraf en een tijd naijlen daarna. En een mail die je herschrijft, maakt van een minuut twintig minuten.",
    experimenten: [
      {
        doe: "Noem bij de start van een gesprek je eindtijd en houd je eraan, ook als het goed loopt.",
        waarom: "Die grens is juist wat het gesprek voor jou te doen maakt.",
      },
      {
        doe: "Schrijf de mail die je steeds herschrijft één keer als vaste tekst.",
        waarom: "De vijfde keer is het een sjabloon. Dan kost hij geen twintig minuten meer.",
      },
      {
        doe: "Zeg \"daar kom ik morgen op terug\" als je geen tijd hebt om scherp te antwoorden.",
        waarom: "Dan hoef je niet te antwoorden terwijl je ook nog alles bewust staat aan te sturen.",
      },
    ],
    nietDoen: "Vraag jezelf na een gesprek niet of het goed ging, maar wat het je daarna kostte.",
    behoud: "",
    lees: [
      { titel: "Onzichtbare uitputting: waarom een goed klantgesprek je dagen kost", href: A("onzichtbare-uitputting-klantgesprek") },
      { titel: "Stoppen met maskeren in je bedrijf", href: A("stoppen-met-maskeren-in-je-bedrijf") },
    ],
  },

  "Geld en prijs": {
    waarom:
      "Je prijs verlagen omdat je het ongemak van de ander voelt, noemen mensen pragmatisch. Meestal is het de mask die praat voordat jij erbij bent. De aarzeling van de ander gaat vaak nergens over. En wie in een verkoopgesprek enthousiaster doet dan hij is, belooft dingen die hij niet wilde. Die rekening komt later.",
    experimenten: [
      {
        doe: "Noem je prijs schriftelijk in plaats van in het gesprek.",
        waarom: "Dan valt de reactie niet op het moment dat jij ook moet antwoorden.",
      },
      {
        doe: "Gebruik elke keer dezelfde zin, bijvoorbeeld: \"Dit project is [bedrag] exclusief btw, ik stuur je vanmiddag de opzet.\"",
        waarom: "Onder druk hoef je dan niets te bedenken.",
      },
      {
        doe: "Geef geen korting in het gesprek zelf. Als het moet, kan het morgen per mail.",
        waarom: "Dan beslis je met een koel hoofd, niet op het ongemak van dat moment.",
      },
    ],
    nietDoen: "Een vraag om bij stil te staan: wat zei je in je laatste verkoopgesprek dat je achteraf niet meende?",
    behoud: "",
    lees: [{ titel: "Een eerlijke prijs vragen zonder dat het je dagen kost", href: A("eerlijke-prijs-vragen-zonder-dat-het-je-dagen-kost") }],
    werkblad: { titel: "Het Prijzen-spiekbriefje", href: "/downloads/prijzen-spiekbriefje", zin: "Vijf zinnen voor je volgende prijsgesprek." },
  },

  Netwerken: {
    waarom:
      "Een netwerkborrel is bijna een testopstelling voor overprikkeling, met masking op vol vermogen. Het is een van de duurste vormen van werken die er zijn.",
    experimenten: [
      {
        doe: "Maak een lijstje van je laatste vijf klanten en waar elk vandaan kwam.",
        waarom: "Dat kost tien minuten, lukt ook op een slechte dag en laat zien welk kanaal echt werkt.",
      },
      {
        doe: "Ga je toch? Kies één doel, voer twee gesprekken, ga na anderhalf uur weg en houd de dag erna rustig.",
        waarom: "Dan weet je vooraf wat het je kost, en is het daarna klaar.",
      },
      {
        doe: "Stuur één bekende een berichtje, zonder pitch.",
        waarom: "Dat is voor dit brein de goedkoopste manier om in beeld te blijven.",
      },
    ],
    behoud: "",
    lees: [
      { titel: "Maskeren op netwerk-events", href: A("maskeren-op-netwerk-events") },
      { titel: "Zichtbaarheid en netwerken", href: "/themas/zichtbaarheid-netwerken" },
    ],
  },

  Zichtbaarheid: {
    waarom:
      "Een post schrijven in de stem van een ander is maskeren op papier. Je brein voelt dat het niet klopt en remt. Dat leg je jezelf dan uit als \"ik ben niet consistent\". Bovendien trekken teksten in andermans stem klanten aan die bij die ander passen.",
    experimenten: [
      {
        doe: "Pak de post uit je concepten en plaats hem zoals hij is, of gooi hem weg.",
        waarom: "De derde herschrijving maakt hem niet beter. Dat is uitstel.",
      },
      {
        doe: "Kies één vorm voor drie maanden en zeg de rest hardop af.",
        waarom: "Juist dat afzeggen is wat het werkbaar maakt.",
      },
    ],
    behoud: "",
    lees: [
      { titel: "Een aanbod dat al maanden klaarligt: hoe krijg je het de deur uit?", href: A("aanbod-de-deur-uit") },
      { titel: "Zichtbaarheid en netwerken", href: "/themas/zichtbaarheid-netwerken" },
    ],
  },

  Grenzen: {
    waarom:
      "Het ja is er vaak al voordat je hebt nagedacht. Wie goed maskeert, oogt rustig en krijgt te horen dat hij het zo goed doet. En wie altijd meebeweegt, leert de klant dat er geen grens is.",
    experimenten: [
      {
        doe: "Zeg in het gesprek \"daar kom ik op terug\" en zet je punt daarna in een mail.",
        waarom: "Een mail is vaak eerlijker en scherper dan een gesprek waarin de aardigheid het overneemt.",
      },
      {
        doe: "Zeg op een dag dat het niet gaat één ding af, of stel één ding uit.",
        waarom: "Dat is meer waard dan doorbuffelen.",
      },
      {
        doe: "Leg één grens vooraf vast in je offerte.",
        waarom: "Wat niet is afgesproken, kan ook niet worden overschreden.",
      },
    ],
    behoud: "",
    lees: [{ titel: "Nee zeggen tegen een klant zonder de relatie te breken", href: A("nee-zeggen-zonder-relatie-te-breken") }],
  },

  Energie: {
    waarom:
      "Als je vooraf besluit dat je er fris uit gaat zien, ziet je omgeving niets. Dat is precies het probleem. Uitputting is ook echt als je er sociaal vlot uitziet. Juist dan.",
    experimenten: [
      {
        doe: "Plan de dag na een dag waarop je veel moest maskeren alvast licht in.",
        waarom: "Als zo'n dag er twee kost, dan is dat wat hij kost. Daar kun je maar beter op rekenen.",
      },
      {
        doe: "Neem pauze op een vast tijdstip, niet op gevoel.",
        waarom: "Het signaal van je lijf komt vaak te laat om op te wachten.",
      },
      {
        doe: "Schrijf aan het eind van zo'n dag op wat hij kostte, niet hoe hij ging.",
        waarom: "Na een paar weken zie je wat zo'n dag echt van je vraagt.",
      },
    ],
    behoud: "",
    lees: [
      { titel: "Overprikkeling na klantcontact: de signalen die je vaak mist", href: A("signalen-overprikkeling-na-klantcontact") },
      { titel: "Energie en burn-out bij neurodivergente ondernemers", href: "/themas/energie-burnout" },
    ],
  },
};
