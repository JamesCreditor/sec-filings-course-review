window.CONTENT = {
  phrases: [
    { id:"p_hello", text:"Hello!", ar:"مرحبًا!", tab:"greetings", from:"Step 1" },
    { id:"p_good_morning", text:"Good morning!", ar:"صباح الخير!", tab:"greetings", from:"Step 1" },
    { id:"p_goodbye", text:"Goodbye!", ar:"مع السلامة!", tab:"greetings", from:"Step 1" },
    { id:"p_whats_your_name", text:"What's your name?", ar:"ما اسمك؟", tab:"about", from:"Step 1" },
    { id:"p_my_name_is", text:"My name is …", ar:"اسمي …", tab:"about", from:"Step 1" },
    { id:"p_where_are_you_from", text:"Where are you from?", ar:"من أين أنت؟", tab:"about", from:"Step 1" },
    { id:"p_i_am_from", text:"I am from …", ar:"أنا من …", tab:"about", from:"Step 1" },
    { id:"p_nice_to_meet_you", text:"Nice to meet you.", ar:"تشرّفتُ بمعرفتك.", tab:"about", from:"Step 1" }
  ],
  extraPhrases: [
    { id:"p_nice_to_meet_you_too", text:"Nice to meet you too.", ar:"وأنا أيضًا تشرّفتُ بمعرفتك.", tab:"about", from:"Speaking" },
    { id:"p_see_you_tomorrow", text:"See you tomorrow!", ar:"أراك غدًا!", tab:"greetings", from:"Check" }
  ],
  goals: [
    { id:"g1", text:"I can say hello and goodbye.", ar:"أستطيع أن أُلقي التحية وأن أودّع.", skill:"LISTEN + SPEAK" },
    { id:"g2", text:"I can say my name.", ar:"أستطيع أن أقول اسمي.", skill:"SPEAK" },
    { id:"g3", text:"I can say where I am from.", ar:"أستطيع أن أقول من أين أنا.", skill:"SPEAK + WRITE" },
    { id:"g4", text:"I can ask \"What's your name?\" and \"Where are you from?\", and answer.", ar:"أستطيع أن أسأل عن الاسم والبلد وأن أجيب.", skill:"LISTEN + SPEAK" }
  ],
  countries: [
    { id:"c_saudi_arabia", name:"Saudi Arabia", ar:"أنا من السعودية." },
    { id:"c_egypt", name:"Egypt", ar:"أنا من مصر." },
    { id:"c_jordan", name:"Jordan", ar:"أنا من الأردن." },
    { id:"c_the_uae", name:"the UAE", ar:"أنا من الإمارات." },
    { id:"c_kuwait", name:"Kuwait", ar:"أنا من الكويت." },
    { id:"c_bahrain", name:"Bahrain", ar:"أنا من البحرين." },
    { id:"c_qatar", name:"Qatar", ar:"أنا من قطر." },
    { id:"c_oman", name:"Oman", ar:"أنا من عُمان." },
    { id:"c_yemen", name:"Yemen", ar:"أنا من اليمن." },
    { id:"c_sudan", name:"Sudan", ar:"أنا من السودان." },
    { id:"c_pakistan", name:"Pakistan", ar:"أنا من باكستان." },
    { id:"c_india", name:"India", ar:"أنا من الهند." },
    { id:"c_the_philippines", name:"the Philippines", ar:"أنا من الفلبين." },
    { id:"c_the_uk", name:"the UK", ar:"أنا من المملكة المتحدة." },
    { id:"c_the_usa", name:"the USA", ar:"أنا من الولايات المتحدة." }
  ],
  instructions: {
    1:{ en:"Press Start to begin.", ar:"اضغط على ابدأ للبدء.", file:"i01" },
    2:{ en:"Tap Sarah to hear her.", ar:"اضغط على سارة لتسمعها.", file:"i02" },
    3:{ en:"Tap each goal to hear it.", ar:"اضغط على كل هدف لتسمعه.", file:"i03" },
    4:{ en:"Tap each card to hear it.", ar:"اضغط على كل بطاقة لتسمعها.", file:"i04" },
    5:{ en:"Match each picture to its words.", ar:"طابق كل صورة مع كلماتها.", file:"i05" },
    6:{ en:"Listen, then choose the picture.", ar:"استمع، ثم اختر الصورة.", file:"i06" },
    7:{ en:"Choose Omar's reply to Sarah.", ar:"اختر رد عمر على سارة.", file:"i07" },
    8:{ en:"Drag the words to make Omar's sentence.", ar:"اسحب الكلمات لتكوين جملة عمر.", file:"i08" },
    9:{ en:"Choose Omar's reply to Sarah.", ar:"اختر رد عمر على سارة.", file:"i07" },
    "10a":{ en:"Watch Omar.", ar:"شاهد عمر.", file:"i10a" },
    "10b":{ en:"Press the mic and say the sentence.", ar:"اضغط على الميكروفون وقل الجملة.", file:"i10b" },
    "10c":{ en:"Compare, then choose Yes or Try again.", ar:"قارن، ثم اختر نعم أو حاول مرة أخرى.", file:"i10c" },
    "11a":{ en:"Write your name.", ar:"اكتب اسمك.", file:"i11a" },
    "11b":{ en:"Choose your country.", ar:"اختر بلدك.", file:"i11b" },
    "11c":{ en:"Save your sentences to My Phrasebook.", ar:"احفظ جملك في دفتر العبارات.", file:"i11c" },
    12:{ en:"Tap a phrase to hear it again.", ar:"اضغط على العبارة لتسمعها مرة أخرى.", file:"i12" },
    13:{ en:"Listen to Sarah, then choose the best reply.", ar:"استمع إلى سارة، ثم اختر أفضل رد.", file:"i13" },
    14:{ en:"Tap each card to hear it again.", ar:"اضغط على كل بطاقة لتسمعها مرة أخرى.", file:"i14" },
    15:{ en:"Download your certificate and your phrasebook.", ar:"نزّل شهادتك ودفتر عباراتك.", file:"i15" }
  },
  hints: {
    5:{ en:"Hint: tap the words to hear them.", ar:"تلميح: اضغط على الكلمات لتسمعها." },
    7:{ en:"Hint: Sarah asks for a name.", ar:"تلميح: سارة تسأل عن الاسم." },
    8:{ en:"Hint: The sentence starts with \"My\".", ar:"تلميح: الجملة تبدأ بكلمة My." },
    9:{ en:"Hint: Start with \"I am from …\", then try again.", ar:"تلميح: ابدأ بعبارة «I am from» ثم حاول مرة أخرى.", file:"i09_hint" }
  },
  progress: {
    1:{ pct:2, label:"Start" },
    2:{ pct:8, label:"Story" },
    3:{ pct:14, label:"Goals" },
    4:{ pct:22, label:"Learn · 1 of 8" },
    5:{ pct:30, label:"Practise · 2 of 8" },
    6:{ pct:38, label:"Practise · 3 of 8" },
    7:{ pct:46, label:"Practise · 4 of 8" },
    8:{ pct:54, label:"Practise · 5 of 8" },
    9:{ pct:58, label:"Practise · 6 of 8" },
    10:{ pct:66, label:"Speak · 7 of 8" },
    11:{ pct:72, label:"Your turn · 8 of 8" },
    12:{ pct:76, label:"My Phrasebook" },
    13:{ pct:82, label:"Role-play check" },
    14:{ pct:86, label:"Review" },
    15:{ pct:100, label:"Complete" }
  },
  match: [
    { pic:"hello", word:"Hello!", audio:"p_hello", ok:"n05_ok_hello" },
    { pic:"morning", word:"Good morning!", audio:"p_good_morning", ok:"n05_ok_morning" },
    { pic:"from", word:"I am from …", audio:"p_i_am_from", ok:"n05_ok_from" },
    { pic:"name", word:"My name is …", audio:"p_my_name_is", ok:"n05_ok_name" }
  ],
  replies07: [
    { text:"My name is Omar.", audio:"p_my_name_is_omar", ok:true },
    { text:"I am from Riyadh.", audio:"p_i_am_from_riyadh", ok:false },
    { text:"Goodbye!", audio:"p_goodbye", ok:false }
  ],
  replies09: [
    { text:"I am from Riyadh.", audio:"p_i_am_from_riyadh", ok:true },
    { text:"My name is Omar.", audio:"p_my_name_is_omar", ok:false },
    { text:"Goodbye!", audio:"p_goodbye", ok:false }
  ],
  tiles08: [
    { id:"w_my", text:"My" }, { id:"w_name", text:"name" }, { id:"w_is", text:"is" },
    { id:"w_omar", text:"Omar." }, { id:"w_from", text:"from" }
  ],
  answer08: ["My","name","is","Omar."],
  checkA: [
    { id:"A1", type:"choice", clip:null, sarah:"s_good_morning_omar", line:"Good morning, Omar!", context:"The next morning. You are Omar.",
      options:[{t:"Good morning, Sarah!", a:"p_good_morning_sarah", ok:true},{t:"Goodbye!", a:"p_goodbye"},{t:"I am from Riyadh.", a:"p_i_am_from_riyadh"}] },
    { id:"A2", type:"build", sarah:"s_whats_your_name", line:"What's your name?", context:"Sarah asks your name. You are Omar.",
      tiles:["My","name","is","Omar.","from"], answer:["My","name","is","Omar."] },
    { id:"A3", type:"choice", sarah:"s_nice_to_meet_you_omar", line:"Nice to meet you, Omar.", context:"Sarah meets Omar. You are Omar.",
      options:[{t:"Nice to meet you too.", a:"p_nice_to_meet_you_too", ok:true},{t:"My name is Sarah.", a:"p_my_name_is"},{t:"Good morning, Riyadh.", a:"p_good_morning"}] },
    { id:"A4", type:"choice", sarah:"s_where_are_you_from", line:"Where are you from?", context:"Sarah asks where Omar is from.",
      options:[{t:"I am from Riyadh.", a:"p_i_am_from_riyadh", ok:true},{t:"My name is Omar.", a:"p_my_name_is_omar"},{t:"Nice to meet you.", a:"p_nice_to_meet_you"}] },
    { id:"A5", type:"choice", clip:"s5_see_you", sarah:null, line:"See you tomorrow!", context:"End of the day. The team meeting is over. You are Omar.",
      options:[{t:"Goodbye! See you tomorrow.", a:"p_goodbye_see_you_tomorrow", ok:true},{t:"Nice to meet you too.", a:"p_nice_to_meet_you_too"},{t:"My name is Omar.", a:"p_my_name_is_omar"}] }
  ],
  checkB: [
    { id:"B1", type:"choice", sarah:"s_goodbye_omar", line:"Goodbye, Omar! See you tomorrow.", context:"Sarah says goodbye.",
      options:[{t:"Goodbye! See you tomorrow.", a:"p_goodbye_see_you_tomorrow", ok:true},{t:"Hello, Sarah!", a:"p_hello_sarah"},{t:"My name is Omar.", a:"p_my_name_is_omar"}] },
    { id:"B2", type:"build", sarah:"s_where_are_you_from", line:"Where are you from?", context:"Build Omar's answer.",
      tiles:["I","am","from","Riyadh.","name"], answer:["I","am","from","Riyadh."] },
    { id:"B3", type:"choice", sarah:"s_hello_im_sarah", line:"Hello! I'm Sarah.", context:"Sarah says hello.",
      options:[{t:"Hello, Sarah!", a:"p_hello_sarah", ok:true},{t:"Goodbye!", a:"p_goodbye"},{t:"I am from Riyadh.", a:"p_i_am_from_riyadh"}] },
    { id:"B4", type:"choice", sarah:"s_whats_your_name", line:"What's your name?", context:"Sarah asks a name.",
      options:[{t:"My name is Omar.", a:"p_my_name_is_omar", ok:true},{t:"I am from Riyadh.", a:"p_i_am_from_riyadh"},{t:"Good morning!", a:"p_good_morning"}] },
    { id:"B5", type:"choice", sarah:"s_nice_to_meet_you", line:"Nice to meet you.", context:"Sarah meets Omar.",
      options:[{t:"Nice to meet you too.", a:"p_nice_to_meet_you_too", ok:true},{t:"See you tomorrow!", a:"p_see_you_tomorrow"},{t:"What's your name?", a:"p_whats_your_name"}] }
  ],
  reviewYou: {
    A1:{ sarah:"Good morning, Omar!", you:"Good morning, Sarah!", youAudio:"p_good_morning_sarah", sarahAudio:"s_good_morning_omar" },
    A2:{ sarah:"What's your name?", you:"My name is Omar.", youAudio:"p_my_name_is_omar", sarahAudio:"s_whats_your_name" },
    A3:{ sarah:"Nice to meet you, Omar.", you:"Nice to meet you too.", youAudio:"o_nice_to_meet_you_too", sarahAudio:"s_nice_to_meet_you_omar", omar:true },
    A4:{ sarah:"Where are you from?", you:"I am from Riyadh.", youAudio:"p_i_am_from_riyadh", sarahAudio:"s_where_are_you_from" },
    A5:{ sarah:"See you tomorrow!", you:"Goodbye! See you tomorrow.", youAudio:"p_goodbye_see_you_tomorrow", sarahAudio:"p_see_you_tomorrow", sarahPhrase:true }
  }
};
