/* Inbox Inspector content. All companies are fictional.
   Body: array of blocks. A block is {p:[...segments]}, {button:{text,href,z}}, {attach:{name,size,type,z}} or {sign:[lines]}.
   A segment is plain text or {z:"zoneId", text:"..."}. {first} is replaced with the pupil's first name. */
window.REASONS = [
  { id: "sender", label: "Odd sender address" },
  { id: "urgency", label: "Urgency, threat or fear" },
  { id: "greeting", label: "Generic greeting" },
  { id: "link", label: "Link goes somewhere else" },
  { id: "attach", label: "Unexpected attachment" },
  { id: "secrets", label: "Asks for passwords, money or something unsafe" },
  { id: "spelling", label: "Spelling or grammar mistakes" },
  { id: "toogood", label: "Too good to be true" },
  { id: "curiosity", label: "Curiosity bait" }
];

window.EMAILS = {
  demo: [
    { id: "streambox", fromName: "StreamBox Support", from: "security@streambox-acc0unts.net", fromZ: "s", subject: "URGENT!! Your account will be DELETED", subjectZ: "u", time: "Today 08:15", phish: true,
      body: [
        { p: [{ z: "g", text: "Dear Valued Customer," }] },
        { p: ["We have detected unusual activity on your account. ", { z: "t", text: "Your account will be deleted in 24 hours" }, " unless you verify your details."] },
        { button: { text: "Verify my account", href: "http://streambox.verify-login.ru/acc", z: "l" } },
        { p: ["Please also ", { z: "x", text: "confirm your card number and password" }, " when you log in."] },
        { sign: ["Thank you,", { z: "sp", text: "StreamBox Secuirty Team" }] }
      ],
      zones: {
        s: { r: ["sender"], label: "lookalike sender", why: "streambox-acc0unts.net uses a zero instead of an \"o\". It isn't StreamBox's real address." },
        u: { r: ["urgency"], label: "scary subject", why: "Capitals, \"!!\" and a threat are there to make you panic." },
        g: { r: ["greeting"], label: "generic greeting", why: "\"Dear Valued Customer\": a real company knows your name." },
        t: { r: ["urgency"], label: "24-hour threat", why: "A deadline rushes you so you don't stop and think." },
        l: { r: ["link"], label: "hidden link", why: "The button says StreamBox, but it goes to a .ru website." },
        x: { r: ["secrets"], label: "asks for card + password", why: "Real companies never ask for your password or card number by email." },
        sp: { r: ["spelling"], label: "spelling mistake", why: "\"Secuirty\" is misspelt. Real security teams check their emails." }
      } }
  ],

  must: [
    { id: "pixelplay", fromName: "Pixelplay Rewards", from: "rewards@pixe1play-games.com", fromZ: "s", subject: "You've WON 10,000 Gems!!!", subjectZ: "w", time: "Today 07:02", phish: true,
      body: [
        { p: [{ z: "g", text: "Hi Player," }] },
        { p: ["Congratulations! Your account has been randomly selected for our mega giveaway. 10,000 Gems are waiting for you."] },
        { p: ["To claim your prize, ", { z: "u", text: "you must log in within 1 hour" }, " or your Gems will be given to another player."] },
        { button: { text: "Claim my Gems", href: "http://pixelplay-gems-free.win/claim", z: "l" } },
        { p: ["On the next page you will need to ", { z: "x", text: "confirm your username, password and date of birth" }, "."] },
        { sign: ["Good luck!", "The Pixelplay Team"] }
      ],
      zones: {
        s: { r: ["sender"], label: "lookalike sender", why: "It says pixe1play with the number 1, not the letter l. Anyone can buy a lookalike address." },
        w: { r: ["toogood"], label: "too good to be true", why: "10,000 free Gems for doing nothing? Free prizes are the oldest bait there is." },
        g: { r: ["greeting"], label: "generic greeting", why: "\"Hi Player\": if Pixelplay really knew you, they'd use your username." },
        u: { r: ["urgency"], label: "1-hour deadline", why: "\"Within 1 hour\" is there to rush you before you think." },
        l: { r: ["link"], label: "fake .win link", why: "The button goes to pixelplay-gems-free.win, not Pixelplay's real site." },
        x: { r: ["secrets"], label: "asks for password + date of birth", why: "No real game company asks for your password and date of birth to give you a prize." }
      } },

    { id: "parcelpost", fromName: "ParcelPost Deliveries", from: "noreply@parcelpost-delivery-uk.co", fromZ: "s", subject: "We missed you! Action required", time: "Today 07:42", phish: true,
      body: [
        { p: [{ z: "g", text: "Dear Customer," }] },
        { p: ["We tried to deliver your parcel today but nobody was home. To rebook, ", { z: "f", text: "pay the £1.99 redelivery fee within 12 hours" }, " or your parcel will be returned to the sender."] },
        { button: { text: "Rebook delivery", href: "http://parcelpost-redelivery.info/pay", z: "l" } },
        { p: ["Your redelivery form is attached."] },
        { attach: { name: "Redelivery_Form.zip", size: "218 KB", type: ".zip compressed folder (can hide programs)", z: "a" } },
        { sign: [{ z: "sp", text: "Thank you for choosing ParcelPost, we appriciate you're custom." }, "ParcelPost Customer Team"] }
      ],
      zones: {
        s: { r: ["sender"], label: "odd sender", why: "parcelpost-delivery-uk.co isn't ParcelPost's real address. It's a lookalike." },
        g: { r: ["greeting"], label: "generic greeting", why: "\"Dear Customer\": a company you really use knows your name." },
        f: { r: ["urgency", "secrets"], label: "fee + 12-hour deadline", why: "A small fee and a short deadline make you pay without thinking. The fake page steals your card details." },
        l: { r: ["link"], label: "hidden link", why: "The button says \"Rebook delivery\" but goes to parcelpost-redelivery.info, a different site." },
        a: { r: ["attach"], label: ".zip attachment", why: "A .zip you weren't expecting can hide malware. Delivery firms don't send forms as zips." },
        sp: { r: ["spelling"], label: "spelling mistakes", why: "\"appriciate\" and \"you're custom\" are mistakes a real company would fix." }
      } },

    { id: "schoolit", fromName: "School IT Helpdesk", from: "it-helpdesk@school-account-update.com", fromZ: "s", subject: "Your password expires TODAY", subjectZ: "u", time: "Today 08:30", phish: true,
      body: [
        { p: [{ z: "g", text: "Dear student," }] },
        { p: ["Our records show that your school password will expire at 5pm today."] },
        { p: [{ z: "t", text: "If you do not update it, your account will be deleted and you will lose all your work and homework." }] },
        { button: { text: "Keep my password", href: "http://yourschool-login.account-verify.net/reset", z: "l" } },
        { p: ["If the button does not work, ", { z: "x", text: "reply to this email with your current password" }, " and we will keep it active for you."] },
        { sign: ["IT Services"] }
      ],
      zones: {
        s: { r: ["sender"], label: "outside address", why: "Real school emails come from the school's own domain (yourschool.sch.uk), not school-account-update.com." },
        u: { r: ["urgency"], label: "\"expires TODAY\"", why: "Capitals and a same-day deadline are there to rush you." },
        g: { r: ["greeting"], label: "\"Dear student\"", why: "Your school knows your name. \"Dear student\" means they don't." },
        t: { r: ["urgency"], label: "threat to delete your work", why: "Scaring you about losing your homework is meant to make you panic and click." },
        l: { r: ["link"], label: "hidden link", why: "The button goes to account-verify.net, not your school's website." },
        x: { r: ["secrets"], label: "asks for your password", why: "Real IT staff never ask for your password, by email or any other way." }
      } }
  ],

  should: [
    { id: "friendspace", fromName: "FriendSpace", from: "notify@friendspace-alerts.co", fromZ: "s", subject: "Someone posted a photo of you", time: "Yesterday 21:14", phish: true,
      body: [
        { p: [{ z: "g", text: "Hi there," }] },
        { p: [{ z: "c", text: "Someone has shared an embarrassing photo of you and everyone is laughing at it." }] },
        { button: { text: "See the photo", href: "http://friendspace.photo-login.co/view", z: "l" } },
        { p: [{ z: "x", text: "You must log in with your email and password to view it." }] },
        { sign: ["The FriendSpace Team"] }
      ],
      zones: {
        s: { r: ["sender"], label: "odd sender", why: "friendspace-alerts.co isn't FriendSpace's real address." },
        g: { r: ["greeting"], label: "generic greeting", why: "\"Hi there\": a site you use would know your name." },
        c: { r: ["curiosity", "urgency"], label: "curiosity bait", why: "\"An embarrassing photo of you\": you want to look, which is exactly the point." },
        l: { r: ["link"], label: "hidden link", why: "The link goes to photo-login.co, a fake login site." },
        x: { r: ["secrets"], label: "asks you to log in", why: "Logging in on a fake page hands over your password." }
      } },

    { id: "computing", fromName: "Computing Department", from: "computing@yourschool.sch.uk", subject: "Reminder: Cyber Security lesson on Thursday", time: "Yesterday 16:05", phish: false,
      body: [
        { p: ["Hi {first},"] },
        { p: ["Just a reminder that on Thursday we start the Inspector CTF in teams of three. There's nothing to prepare."] },
        { p: ["If you'd like to read the rules first, they're on the class page:"] },
        { button: { text: "yourschool.sch.uk/computing/year8", href: "https://yourschool.sch.uk/computing/year8" } },
        { sign: ["See you then,", "Mr Gordon, Computing"] }
      ],
      zones: {} },

    { id: "gamevault", fromName: "GameVault Gifts", from: "gifts@gamevault-free.net", fromZ: "s", subject: "FREE coin generator, 100% working", subjectZ: "w", time: "Monday 18:40", phish: true,
      body: [
        { p: [{ z: "g", text: "Hey gamer," }] },
        { p: ["Download our coin generator and get unlimited coins in any game in seconds."] },
        { attach: { name: "Coin_Generator.exe", size: "4.2 MB", type: ".exe program (it runs when you open it)", z: "a" } },
        { p: [{ z: "x", text: "Turn off your antivirus before you open it, or it might block the download." }] },
        { sign: ["Have fun!", "GameVault"] }
      ],
      zones: {
        s: { r: ["sender"], label: "odd sender", why: "gamevault-free.net is a made-up address, not a real game company." },
        w: { r: ["toogood"], label: "too good to be true", why: "Unlimited free coins? This is how trojans tempt you." },
        g: { r: ["greeting"], label: "generic greeting", why: "\"Hey gamer\": they don't know who you are." },
        a: { r: ["attach"], label: ".exe attachment", why: "An .exe is a program. Opening it runs it, which is how a trojan gets in." },
        x: { r: ["secrets"], label: "turn off your antivirus", why: "Anyone asking you to switch off your protection is up to no good." }
      } },

    { id: "avalon", fromName: "Bank of Avalon", from: "security@bankofavalon.secure-alerts.com", fromZ: "s", subject: "Unusual sign-in to your account", time: "Monday 06:55", phish: true,
      body: [
        { p: [{ z: "g", text: "Dear Valued Customer," }] },
        { p: [{ z: "t", text: "We noticed a sign-in from another country. If this wasn't you, your account will be frozen in 24 hours." }] },
        { button: { text: "Secure my account", href: "http://bankofavalon.account-check.ru/login", z: "l" } },
        { p: ["To unfreeze your account, ", { z: "x", text: "confirm your full card number and PIN" }, "."] },
        { sign: [{ z: "sp", text: "Bank of Avlaon Security" }] }
      ],
      zones: {
        s: { r: ["sender"], label: "tricky sender", why: "The real address is secure-alerts.com. \"bankofavalon.\" at the start is just decoration." },
        g: { r: ["greeting"], label: "generic greeting", why: "Your bank knows your name." },
        t: { r: ["urgency"], label: "24-hour threat", why: "Fear plus a deadline: classic panic button." },
        l: { r: ["link"], label: "hidden link", why: "The button goes to a .ru website, not the bank." },
        x: { r: ["secrets"], label: "asks for card + PIN", why: "A bank will NEVER ask for your PIN. Ever." },
        sp: { r: ["spelling"], label: "misspelt name", why: "\"Avlaon\": the bank can't even spell its own name." }
      } }
  ]
};

window.TRICKS = [
  { id: "urgency", label: "Urgency" },
  { id: "authority", label: "Authority" },
  { id: "fear", label: "Fear" },
  { id: "curiosity", label: "Curiosity" },
  { id: "greed", label: "Greed" }
];

window.TRICK_QUIZ = [
  { text: "You must log in within 1 hour or your Gems will be given to another player.", ok: ["urgency"], why: "A tight deadline stops you thinking it through." },
  { text: "Your account has been randomly selected to receive 10,000 free Gems!", ok: ["greed"], why: "Free stuff makes us want it so much we stop being careful." },
  { text: "Your account will be deleted and you will lose all your work and homework.", ok: ["fear"], why: "Scaring you about losing something makes you panic and click." },
  { text: "Someone has shared an embarrassing photo of you and everyone is laughing at it.", ok: ["curiosity", "fear"], why: "You just have to look, which is exactly what the attacker wants." },
  { text: "This is the School IT Helpdesk. Please reply with your current password.", ok: ["authority"], why: "Pretending to be someone in charge makes us do what we're told." },
  { text: "If this wasn't you, your account will be frozen in 24 hours.", ok: ["urgency", "fear"], why: "A threat plus a deadline is a double panic button." },
  { text: "Get unlimited coins in any game in seconds, 100% free!", ok: ["greed"], why: "Too good to be true usually is." },
  { text: "Message from your Head of Year: complete this form today or you'll get a detention.", ok: ["authority", "fear"], why: "Someone important, plus a threat. Check it's really them by asking in person." }
];
