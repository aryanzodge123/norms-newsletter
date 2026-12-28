/* The front page's content, and the only place it is written.
 *
 * Every headline, score and outlet count here was published in an edition in
 * site/content/editions. They are examples of what the app does, not today's
 * news, so nothing on the page calls them current. The names of the running
 * stories (US Open tennis, Starship's 15th flight, Formula 1 title race) are
 * the page's own grouping of those stories.
 *
 * No em dashes (CLAUDE.md rule 7). Curly quotes are real characters, because
 * these are rendered as React text.
 */

export const TOPIC_COLOR = {
  Tech: '#8A4B2A', AI: '#2F4F6B', World: '#3F6A50', Science: '#8A5A00', Cyber: '#6B3F5E',
  Politics: '#4B4A63', 'US politics': '#4B4A63', Business: '#7A3B3B',
}

/* The Stories section. The first one is also the running example further down. */
export const STORIES = [
  {
    topic: 'Tech',
    title: 'FAA ground stop halted all US departing flights for hours',
    meta: 'Score 9, 6 outlets',
    happened: 'On Friday afternoon, the FAA ordered a ground stop for all departing flights in the United States. The Transportation Secretary said a communication problem was affecting every air route control center. Planes already in the air were allowed to land.',
    matters: 'If you had a flight planned that day, it likely was delayed or canceled. The FAA said international flights would be handled case by case. Ground stops like this are rare, so the outage shows how much daily travel depends on a few shared systems.',
    background: 'The Federal Aviation Administration, or FAA, is the U.S. agency that manages air traffic and keeps flights safe. A ground stop means flights are held on the runway or at the gate and cannot take off. Ground stops usually affect one airport or region. This one covered the whole country.',
    sources: [
      'NBC News',
      'TechCrunch',
      'Ars Technica',
      'The Verge',
      'The Guardian',
      'BBC'
    ]
  },
  {
    topic: 'Tech',
    title: 'Microsoft Outlook and Teams outage disrupted millions for nearly 24 hours',
    meta: 'Score 7, 2 outlets',
    happened: 'Microsoft’s services went down for almost 24 hours, affecting Outlook and Teams. The outage reached more than 70 countries, according to BBC reporting. Services were broadly recovering by Friday afternoon, but Microsoft said it did not know when everything would fully return.',
    matters: 'If you rely on work email or Teams, you may have had trouble sending or getting messages. Experts warned that businesses in Australia could lose money, and some small firms might close.',
    background: 'Microsoft makes Outlook, the email program, and Teams, the chat and video app many offices use every day. Its cloud services run behind the scenes for many businesses and governments. When those services go down, people can lose access to email and meetings.',
    sources: [
      'The Guardian',
      'BBC'
    ]
  },
  {
    topic: 'Science',
    title: 'SpaceX Starship completes 15th test flight, setting up possible catch Saturday',
    meta: 'Score 6, 1 outlet',
    happened: 'Starship lifted off right on schedule Friday evening. The launch took place as the Sun sank toward the western horizon. Winds were calm, so the rocket’s white plume hung in the air for many minutes. The first stage rose cleanly and then released the upper stage over the Gulf of Mexico.',
    matters: 'For most people, this flight changes nothing right away. A catch on Saturday would be a test of whether the rocket can be recovered and flown again. If that works, it could shape how future rockets are built and used.',
    background: 'Starship is a very large rocket that launches from Starbase, a site in South Texas. Each test flight lets engineers see how the rocket performs in real conditions. Friday’s flight was Starship’s 15th test flight. Its previous test came more than three years earlier.',
    sources: [
      'Ars Technica'
    ]
  },
  {
    topic: 'World',
    title: 'All 130 passengers rescued after New Orleans cruise ship collision',
    meta: 'Score 6, 1 outlet',
    happened: 'A tanker struck the cruise ship, which was left lying on its side in the river. The cargo vessel involved is named Atlantic Asphalt. About 130 people were on board and have been rescued. Thirty-two people were taken to hospital with injuries that are not critical. Officials say no one is unaccounted for.',
    matters: 'For most people this changes little in daily life. It does show how risky busy river traffic can be near city docks. Investigators will look at why the steering failed, and their findings could lead to new safety rules for ships on the Mississippi.',
    background: 'American Heritage is a cruise ship that was docked in New Orleans. A cruise ship is a large vessel that carries tourists on trips. The Mississippi River runs past the city and is busy with cargo ships carrying goods up and down the water.',
    sources: [
      'BBC'
    ]
  }
]

/* The Edition section. */
export const GLANCE = [
  {
    topic: 'Tech',
    title: 'FAA halted all US departing flights for hours'
  },
  {
    topic: 'AI',
    title: 'Nvidia CEO Jensen Huang stepped down after 33 years'
  },
  {
    topic: 'World',
    title: 'Trump, Putin and Xi plan to meet in China next week'
  },
  {
    topic: 'Science',
    title: 'The US lost its measles elimination status'
  }
]

export const YOUR_STORIES = [
  {
    topic: 'Tech',
    title: 'Microsoft Outlook and Teams outage disrupted millions for nearly 24 hours',
    meta: 'Score 7, 2 outlets'
  },
  {
    topic: 'AI',
    title: 'Nvidia CEO Jensen Huang steps down after 33 years',
    meta: 'Score 8, 2 outlets'
  },
  {
    topic: 'Science',
    title: 'SpaceX Starship completes 15th test flight, setting up possible catch Saturday',
    meta: 'Score 6, 1 outlet'
  }
]

/* The Explore section. */
export const MAJOR = [
  {
    title: 'FAA ground stop halted all US departing flights for hours',
    meta: 'Score 9, 6 outlets'
  },
  {
    title: 'Microsoft Outlook and Teams outage disrupted millions for nearly 24 hours',
    meta: 'Score 7, 2 outlets'
  },
  {
    title: 'Trump, Putin, and Xi plan historic joint meeting in China next week',
    meta: 'Score 7, 1 outlet'
  }
]

export const WEEK = [
  {
    topic: 'Tech',
    score: 9,
    title: 'FAA ground stop halted all US departing flights for hours'
  },
  {
    topic: 'AI',
    score: 8,
    title: 'Nvidia CEO Jensen Huang steps down after 33 years'
  },
  {
    topic: 'Politics',
    score: 8,
    title: 'Lauren Boebert loses Colorado House seat to Democrat Eileen Laubacher'
  },
  {
    topic: 'Cyber',
    score: 7,
    title: 'France says Iran was behind cyberattack on 700 supermarket refrigeration systems'
  },
  {
    topic: 'Politics',
    score: 7,
    title: 'Mississippi elects first Democratic senator since 1982'
  },
  {
    topic: 'Tech',
    score: 7,
    title: 'Microsoft Outlook and Teams outage disrupted millions for nearly 24 hours'
  },
  {
    topic: 'World',
    score: 7,
    title: 'Trump, Putin, and Xi plan historic joint meeting in China next week'
  },
  {
    topic: 'Cyber',
    score: 7,
    title: 'Hackers are actively exploiting a critical Linux SSH vulnerability'
  },
  {
    topic: 'Science',
    score: 6,
    title: 'SpaceX Starship completes 15th test flight, setting up possible catch Saturday'
  },
  {
    topic: 'World',
    score: 6,
    title: 'All 130 passengers rescued after New Orleans cruise ship collision'
  }
]

/* The running story and the chat about it. */
export const RUNNING_DAYS = [
  {
    day: 'Nov 14',
    summary: 'The FAA held every departing US flight on Friday after a communications fault affected all of its control centers. Planes already in the air were allowed to land.',
    count: '1 story so far',
    title: 'FAA ground stop halted all US departing flights for hours',
    meta: 'Score 9, 6 outlets'
  },
  {
    day: 'Nov 15',
    summary: 'The stop has been traced to a single router in southern Arkansas. Airports were returning to normal on Saturday, with some delays and cancellations.',
    count: '3 new stories',
    title: 'US aviation shutdown blamed on defense contractor router',
    meta: 'Score 4, 1 outlet'
  },
  {
    day: 'Nov 17',
    summary: 'The argument has moved to the fix. The Trump administration wants tens of billions of dollars for air traffic control. Democrats question the price.',
    count: '1 new story',
    title: 'Trump administration seeks to deflect responsibility for nationwide air travel ground stop',
    meta: 'Score 6, 1 outlet'
  },
  {
    day: 'Nov 18',
    summary: 'The FAA has paused new router installs. The stop lasted more than four hours, the longest halt to US departures since 9/11.',
    count: '1 new story',
    title: 'FAA pauses router installs after nationwide flight ground stop',
    meta: 'Score 7, 1 outlet'
  }
]

export const ASKS = [
  {
    q: 'What caused the ground stop?',
    find: 'ground stop',
    a: 'The Transportation Secretary said an overloaded router in southern Arkansas appeared to be the cause. It was part of an upgrade to the system that feeds radar to air traffic control.',
    cites: [
      {
        kind: 'Running story',
        title: 'US flight ground stop'
      },
      {
        kind: 'Story, Nov 18',
        title: 'FAA pauses router installs after nationwide flight ground stop'
      }
    ]
  },
  {
    q: 'How big was it?',
    find: 'ground stop flights',
    a: 'The FAA held every departing US flight for more than four hours. By 6:16 pm ET, FlightAware listed more than 10,000 delayed flights and about 3,400 canceled. It was the longest halt to US departures since 9/11.',
    cites: [
      {
        kind: 'Story, Nov 14',
        title: 'FAA ground stop halted all US departing flights for hours'
      },
      {
        kind: 'Story, Nov 18',
        title: 'FAA pauses router installs after nationwide flight ground stop'
      }
    ]
  },
  {
    q: 'Has it been fixed?',
    find: 'FAA router',
    a: 'Flights were returning to normal the next day, with some delays. On November 17 the FAA said it would pause new router installs. The argument over how to pay for a wider fix was still going.',
    cites: [
      {
        kind: 'Story, Nov 15',
        title: 'FAA ground stop disrupted college football travel and schedules'
      },
      {
        kind: 'Story, Nov 17',
        title: 'Trump administration seeks to deflect responsibility for nationwide air travel ground stop'
      }
    ]
  }
]

/* Past editions, newest first. `date` is also the path on the newsletter site. */
export const EDITIONS = [
  {
    date: '2026-11-23',
    label: 'Nov 23',
    headline: 'Democrats take largest House majority since 1992 after flipping North Carolina seat by 330 votes',
    stories: [
      {
        topic: 'US politics',
        title: 'Democrats flip North Carolina House seat by 330 votes, securing largest majority since 1992'
      },
      {
        topic: 'World',
        title: 'COP31 climate talks end without deal after record-long negotiations'
      },
      {
        topic: 'US politics',
        title: 'US Army plans emergency detonation of bomb chemicals in Iowa despite court hold'
      }
    ]
  },
  {
    date: '2026-11-22',
    label: 'Nov 22',
    headline: 'FBI investigates breach of nationwide law enforcement criminal information database',
    stories: [
      {
        topic: 'AI',
        title: 'Mathematician says Anthropic’s Claude helped crack major math problem, experts confirm'
      },
      {
        topic: 'Cyber',
        title: 'FBI investigates suspected breach of nationwide criminal information database'
      },
      {
        topic: 'Tech',
        title: 'Meta planned Project Gryffindor to boost Instagram use among school students'
      },
      {
        topic: 'US politics',
        title: 'Trump orders federal contractors to clear congressional inquiries with White House'
      },
      {
        topic: 'Tech',
        title: 'Tesla rolls out FSD v15 with live visualization and improved safety'
      }
    ]
  },
  {
    date: '2026-11-21',
    label: 'Nov 21',
    headline: 'Russian missiles hit NATO member Poland, alliance calls it grave violation',
    stories: [
      {
        topic: 'Business',
        title: 'Judge approves 7.25 billion dollar Bayer settlement over Roundup cancer claims'
      },
      {
        topic: 'World',
        title: 'French police officers convicted of racist assault on black music producer'
      },
      {
        topic: 'Science',
        title: 'Human liver kept alive outside body for record seven weeks'
      },
      {
        topic: 'Cyber',
        title: 'Researcher finds widespread data leaks across AI service networks'
      },
      {
        topic: 'Cyber',
        title: 'White House removes national cyber director after tech outages'
      }
    ]
  },
  {
    date: '2026-11-20',
    label: 'Nov 20',
    headline: 'International Court of Justice finds Myanmar guilty of Rohingya genocide',
    stories: [
      {
        topic: 'Business',
        title: 'Anthropic closes first day of public trading at $1.3 trillion valuation'
      },
      {
        topic: 'World',
        title: 'Trump, Xi, and Putin hold unprecedented three-leader summit'
      },
      {
        topic: 'Business',
        title: 'UK secures tens of thousands of commercial fridges from hackers in secret operation'
      },
      {
        topic: 'US politics',
        title: 'Federal judge rules agriculture secretary’s religious emails to staff unconstitutional'
      },
      {
        topic: 'Cyber',
        title: 'Hackers reportedly leaked customer data from Visa, Mastercard, and JPMorgan'
      }
    ]
  },
  {
    date: '2026-11-19',
    label: 'Nov 19',
    headline: 'Anthropic set to debut at $83 a share in one of the largest AI public offerings ever',
    stories: [
      {
        topic: 'AI',
        title: 'Anthropic shares priced at $83 for stock market debut Thursday'
      },
      {
        topic: 'US politics',
        title: 'Democrats flipped nine US Senate seats, the most in almost 70 years'
      },
      {
        topic: 'World',
        title: 'Israeli military launches rare ground operation in Gaza beyond Yellow Line'
      },
      {
        topic: 'World',
        title: 'EU proposes 45 billion euro loan for Ukraine to avert cash crisis'
      },
      {
        topic: 'AI',
        title: 'Trump administration under scrutiny over how top Nvidia chips reached China'
      }
    ]
  },
  {
    date: '2026-11-18',
    label: 'Nov 18',
    headline: 'US loses measles elimination status after 26 years as cases reach record levels',
    stories: [
      {
        topic: 'World',
        title: 'Ukraine destroys section of Crimean Bridge in major operation'
      },
      {
        topic: 'Cyber',
        title: 'Hundreds of major websites served malware through Optimizely platform'
      },
      {
        topic: 'AI',
        title: 'GPT-6.2 Astra scores 100 percent on ARC-AGI-3 benchmark'
      },
      {
        topic: 'AI',
        title: 'Google AI answers cut website traffic by 40 percent'
      },
      {
        topic: 'World',
        title: 'US Army officer arrested in UK on spying suspicion moves to military custody'
      }
    ]
  },
  {
    date: '2026-11-17',
    label: 'Nov 17',
    headline: 'Malware spread through Optimizely reached 178 major sites including Zoom and the BBC',
    stories: [
      {
        topic: 'Cyber',
        title: 'Malware spread through Optimizely reached 178 major sites including Zoom and the BBC'
      },
      {
        topic: 'World',
        title: 'US intelligence indicates Iran developing plans to detonate dirty bomb in Washington'
      },
      {
        topic: 'Tech',
        title: 'Three small failures combined to take down Microsoft 365 last week'
      },
      {
        topic: 'AI',
        title: 'US works to close loophole that let China access advanced AI chips'
      },
      {
        topic: 'Business',
        title: 'Review calls for complete system reset to get 440,000 young people into work'
      }
    ]
  }
]

/* The questions at the foot of the page. The longer set is ../faq-content.js. */
export const QUESTIONS = [
  {
    q: 'What is Norm?',
    a: 'A daily news app for iPhone. Each morning it gives you one short edition, made from the topics you follow. When you finish it, there’s nothing more to scroll.'
  },
  {
    q: 'Who writes the stories?',
    a: 'Norm does, and Norm is an AI. It groups what different outlets reported about the same event, scores how much it matters, and writes a short version in plain words. Every story links to the original reporting, so you can check it.'
  },
  {
    q: 'How is it different from other news apps?',
    a: 'Most news apps give you a feed that never ends. Norm gives you a set number of stories, chosen by you, once a day.'
  },
  {
    q: 'Can I read it before the app opens?',
    a: 'Yes. Norm’s original daily edition is free to read on the web, and so is every past one.'
  },
  {
    q: 'What happens to my email?',
    a: 'We use it to tell you how Norm is coming along and when it launches. We never sell or share it. Reply OFF to any message and you’re removed.'
  }
]

/* The cards that come and go in the opening. Lighter stories on purpose. */
export const CARDS = {
  headline: {
    title: 'Scientists detect radio signals from exoplanet for first time',
    text: 'Astronomers picked up radio waves from a planet outside our solar system, a new way to study distant worlds.',
    meta: 'Score 8, 1 outlet'
  },
  major: [
    {
      title: 'Chinese woman wins Fields Medal for first time in mathematics prize history',
      meta: 'Score 7, 1 outlet'
    },
    {
      title: 'Wireless retinal implant approved for sale in 30 countries',
      meta: 'Score 7, 1 outlet'
    },
    {
      title: 'Morocco appoints first woman prime minister',
      meta: 'Score 7, 1 outlet'
    }
  ],
  covering: {
    title: 'Harry Kane wins Ballon d’Or, ending England’s 25-year wait',
    outlets: [
      'BBC',
      'The Guardian',
      'NPR'
    ]
  },
  stories: {
    trex: {
      topic: 'Science',
      title: 'Fossil tooth analysis confirms Tyrannosaurus rex was warm-blooded',
      text: 'A study using new methods proves that T-rex was warm-blooded.',
      meta: 'Score 6, 1 outlet'
    },
    dams: {
      topic: 'Science',
      title: 'Dam removals bring fish back to northeastern US rivers',
      text: 'Removing small dams lets herring and other fish swim back up northeastern rivers.',
      meta: 'Score 6, 1 outlet'
    },
    sand: {
      topic: 'Tech',
      title: 'Finland’s sand battery stores renewable energy as heat',
      text: 'A 13-meter facility stores 100 megawatt-hours of heat in crushed soapstone for a small town.',
      meta: 'Score 6, 1 outlet'
    },
    phob: {
      topic: 'Science',
      title: 'Japan launches mission to collect samples from Mars moon Phobos',
      text: 'Martian Moons eXploration mission will land on Phobos and return samples to Earth in multi-year journey.',
      meta: 'Score 6, 2 outlets'
    },
    math: {
      topic: 'AI',
      title: 'OpenAI announces solution to famous unsolved math problem',
      text: 'OpenAI says it solved the Navier-Stokes problem, one of seven famous Millennium Prize math challenges.',
      meta: 'Score 6, 1 outlet'
    }
  },
  usOpen: {
    title: 'US Open tennis',
    meta: '4 stories in 4 days',
    days: [
      {
        day: 'Sep 11',
        title: 'Sabalenka defeats Pegula to reach third straight US Open final'
      },
      {
        day: 'Sep 12',
        title: 'Alexander Zverev defeated Karen Khachanov in straight sets to reach US Open final'
      },
      {
        day: 'Sep 13',
        title: 'Elena Rybakina defeats Aryna Sabalenka to win US Open'
      },
      {
        day: 'Sep 14',
        title: 'Alexander Zverev wins US Open, adds second major title'
      }
    ]
  },
  starship: {
    title: 'Starship’s 15th flight',
    meta: '2 stories in 2 days',
    days: [
      {
        day: 'Nov 14',
        title: 'SpaceX Starship completes 15th test flight, setting up possible catch Saturday'
      },
      {
        day: 'Nov 15',
        title: 'SpaceX caught Starship upper stage with mechanical tower arms'
      }
    ]
  },
  asks: [
    {
      q: 'How do you catch a rocket?',
      find: 'Starship',
      a: 'Starship’s engines turned it upright, then it moved slowly into a tower’s two extended arms.',
      citeKind: 'Running story',
      citeTitle: 'Starship’s 15th flight',
      found: '2 stories'
    },
    {
      q: 'Why turtles in California?',
      find: 'sea turtles',
      a: 'Olive ridleys nest where water is warm, which suggests the Pacific off California is warming.',
      citeKind: 'Story, Sep 24',
      citeTitle: 'Tropical turtles nest on California beach for first time',
      found: '1 story'
    }
  ]
}

/* What the page says the app does, in one line each. Not drawn on the page:
   scripts/prerender.mjs puts these in llms.txt and the structured data. Each
   one restates a section above, so a change there is a change here. */
export const FEATURES = [
  ['One short edition each morning', 'You choose the topics and how many stories. When you finish it, you’re done.'],
  ['What happened, and why it matters', 'Each story is short and in plain words, with its background and its sources.'],
  ['More to explore', 'Major news, the week at a glance, stories that are heating up, and what everyone’s covering.'],
  ['Running stories', 'Follow a story and pick it up where it left off, one day at a time.'],
  ['Ask Norm', 'Ask a question about the news. The answer names the stories it came from.'],
]
