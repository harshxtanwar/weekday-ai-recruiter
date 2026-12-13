// Real calls from the work trial (Part 1, 12 Dec 2026), de-identified.
// Candidate names, phones, emails and links are replaced (resume PDFs edited in place, links and photos removed).
// Roles, companies, CTCs, notice periods and what was said are as on the calls.

export const REAL_JOBS = {
  bruno: {
    company: "Bruno",
    role: "Product Manager",
    location: "HSR Layout, Bangalore · work from office",
    jd: `Bruno builds an open-source API client: an IDE that teams use to design, test and debug APIs. ~30-40 people.

What you'll do
- Own the roadmap for a developer tool used by engineering teams
- Talk to users, run discovery, write specs and ship with design and engineering
- Track adoption and iterate on feedback and analytics

Looking for
- Product management experience on a product with real users (B2B or developer tools preferred)
- Comfortable working closely with engineers; technical background a plus
- Work from office, HSR Layout, Bangalore`,
    extra_questions: ["Are you willing to WFO from HSR, Bangalore?"],
  },
  cube84: {
    company: "Cube84",
    role: "Service Delivery Leader",
    location: "Chennai · work from office",
    jd: `Cube84 helps enterprises get more out of their CRM: AI automations and optimisation on HubSpot and Salesforce.

What you'll do
- Own delivery across client accounts: scope, timelines, quality and escalations
- Lead senior delivery managers and project managers
- Be the senior point of contact for client stakeholders

Looking for
- Senior delivery or programme leadership in IT services, ideally CRM / Salesforce
- Experience leading managers, not only individual contributors
- Work from office in Chennai`,
    extra_questions: [
      "Okay with work from office from chennai location?",
      "How many directors or senior delivery managers report to you directly? Give exact number and their designation.",
      "COmmunication rating - be very critical",
    ],
  },
  drinkprimeDevops: {
    company: "DrinkPrime",
    role: "DevOps Lead",
    location: "Bangalore · hybrid",
    jd: `DrinkPrime runs a subscription water-purifier service across Indian cities.

What you'll do
- Own cloud infrastructure, CI/CD and reliability for the platform
- Lead DevOps practices: infrastructure as code, monitoring, incident response, cost
- Mentor engineers and set standards

Looking for
- Hands-on DevOps / SRE experience on AWS (GCP or Azure a plus)
- Kubernetes, Terraform, CI/CD pipelines, observability
- Hybrid from Bangalore`,
    extra_questions: ["Okay with Hybrid Bangalore?", "Which cloud do you work on primarily?"],
  },
  drinkprimeTpm: {
    company: "DrinkPrime",
    role: "Technical Project Manager",
    location: "Bangalore · hybrid",
    jd: `DrinkPrime runs a subscription water-purifier service across Indian cities.

What you'll do
- Run delivery for product and engineering teams: planning, sprints, risks, releases
- Coordinate across engineering, product and operations

Looking for
- Development background (Java preferred) moving into project management
- Several years running Agile/Scrum teams
- Hybrid from Bangalore`,
    extra_questions: [
      "Okay with Bangalore Hybrid?",
      "How many years of Tech/Development exp (preferably in Java ) do you have ?",
      "How many Years of Project management exp do you have ?",
      "Ceremonies followed in PM -Agile etc.?",
    ],
  },
  applix: {
    company: "Applix AI",
    role: "Data Engineering Manager",
    location: "Hyderabad (preferred) or Bangalore · work from office",
    jd: `Applix AI builds data and AI platforms for enterprises.

What you'll do
- Lead data platform work: lakehouse architecture, pipelines, governance
- Manage and grow a team of data engineers

Looking for
- Built data platforms in the last 2-3 years
- Snowflake, Delta Lake / Iceberg, Unity Catalog; ELT rather than ETL
- Work from office in Hyderabad (preferred) or Bangalore`,
    extra_questions: [
      "are you willing to WFO in Hyderabad (preferred) or Blr?",
      "have you built data platforms in the last 2-3 years?",
      "rate your experience with snowflake on a scale of 1 to 10?",
      "do you have experience with delta lakes, iceberg and unity catalog?",
      "do you have experience with ELT and not ETL?",
    ],
  },
  compound: {
    company: "Compound Express",
    role: "Software Engineer (Full stack)",
    location: "India",
    jd: `Compound Express is hiring a full-stack software engineer.

Looking for
- Strong Java backend (Java 21, Spring Boot, microservices) on AWS
- Some frontend experience
- Comfortable with Jira-driven delivery`,
    extra_questions: [
      "Whats your split % between backend and frontend?",
      "Rate yourself on a scale of 5 on Java? How long have you used it for?",
    ],
  },
};

const r = (value) => ({ value, evidence: null, source: "recruiter" });

/** Answers from the reviewed write-ups. Used where the AI fill leaves a field empty (marked as typed by the caller). */
export const REAL_CANDIDATES = [
  {
    slug: "ritika-sharma", name: "Ritika Sharma", job: "bruno", status: "Completed all info", resume: "ritika-sharma.pdf", minutes: "8m 06s",
    prior_ic: "Earlier screened by another Weekday recruiter for a different client",
    transcript: `Recruiter: Hello? Yeah, is this Ritika? Yeah, this is Harsh from Weekday on behalf of Bruno for a product manager role.
Recruiter: Is this a good time to talk?
Candidate: Um, sure. I am out if it's like an interview situation.
Recruiter: No, it's not an interview. It's just a screening call, like asking you about your CTC, your expectations, and stuff.
Candidate: Oh, sure, sure.
Recruiter: Um, so I believe somebody already talked to you and took your screening before, right?
Candidate: Yes, I think someone did call, but I might not remember.
Recruiter: Okay. It must be for a different opportunity, I believe. Um, for another company.
Recruiter: Alright, alright. So let me just confirm your details first. So, like, you mentioned that your current company is AI, some AI ecosystem community.
Candidate: Yeah, but I run— so it's like my own company.
Recruiter: Oh, is it— it's your own company, I see.
Candidate: Yeah.
Recruiter: So are you still looking for a switch?
Candidate: Yep.
Recruiter: Alright. And, like, your notice period, I'm assuming it— you can be an immediate joiner, but—
Candidate: Um, not really, because I have to transfer the responsibilities and find someone to take that up. So around, like, 30 days.
Recruiter: Alright. So it's around 30 days.
Candidate: Yeah.
Recruiter: And, um, like, what is your current comp?
Candidate: I mean, um, around 50-ish?
Recruiter: Alright. Um, I mean, it would be great if you could tell me the breakup as well, between fixed and performance and ESOPs.
Candidate: Um, this is all fixed because it's sort of like a revenue and profit, so this is the profit. Which I take as my salary. So, yeah.
Recruiter: Alright, got it. And, like, the reason as to why you're looking for a switch?
Candidate: So right now I'm working in a very ecosystem-community-based role, and on the side I also work as a researcher in neuroscience space. So I'm looking for a product company right now so that there's more implementation of what I do, because right now the only outlet I have is my products, which aren't like, you know, I don't want to scale or it's just like a hobby thing. But I do want to work on a more product-based company so that I can test out what I've learned, obviously, and also implement them. Because there's just a lot that I've worked on, even in the previous role that I had at Rocket, where we scaled the product very quickly and made the product very quickly. So I just want to get back into that, like, hustle of a product.
Recruiter: Yeah, got it. And, like, are you expecting a hike, or what's your expected compensation from the next role?
Candidate: I haven't thought about it much, but like around 50, 55 should be good.
Recruiter: Alright. So around your current comp?
Candidate: Yeah, yeah.
Recruiter: Alright, got it. And, like, do you have any offers in hand currently?
Candidate: A couple of them are ongoing, but none in hand right now.
Recruiter: Alright. And— Sure, and, um, like, this is— this call is on behalf of Bruno, so it would be great if you could go through their website as well.
Candidate: I would definitely. I would also want to know if you know, like, how many employees I have, and, um, like a little bit of more company situation. It's Bangalore-based, right?
Recruiter: Yeah. Uh, it's in Bangalore. So, uh, would you be willing to work from office in Bangalore?
Candidate: Yeah, I saw that, that it's an HSR. So it should work, yeah.
Recruiter: Yeah. So I think they are, uh, built— they have this open-source tool that helps them, uh, that is ideally an IDE that tests APIs for other products, other companies.
Candidate: Got it. And how big is the company? Because, I mean, it feels like a startup, but just wanted to confirm that.
Recruiter: Yeah. It has about, uh, 30 to 40 employees.
Candidate: Okay, cool, cool. That sounds good. No more questions as such.
Recruiter: Yeah, I think, uh— and, like, what's your current location? I'm assuming it's in Bangalore.
Candidate: I keep switching between Delhi and Bangalore, so it's both.
Recruiter: Alright. But you're comfortable relocating as well, right?
Candidate: Yeah, yeah, yeah. I mean, HSR almost, like, 70% of the year, so might as well.
Recruiter: Alright, got it. I mean, seems cool. Uh, we'll give you an update. And, um, did you share your resume with us? I did see your resume and up— like, updated it. So I think it should be the updated one, right?
Candidate: Um, I mean, it has my role as the AI community builder, right?
Recruiter: Yeah, yeah.
Candidate: Yeah, that's the update.
Recruiter: Alright. Okay then, cool. We'll get back to you soon.
Candidate: Sounds good. Thank you.`,
    answers: {
      currentCompany: r("The Hardware Club India (Founder)"), noticePeriod: r("30 days"), npNegotiable: r("Yes"),
      whySwitch: r("wants to get back to building in a product company"), whyThisOpportunity: r("wants to build product again (ex-founder, ex-PM at Rocket)"),
      ctcFixed: r("50"), ctcVariable: r("0"), ctcEsops: r("0"), expectedCtc: r("50-55 LPA"), offers: r("No, a couple of processes ongoing"),
      seenCompanyPage: r("No, asked her to go through"), commsRating: r("9"), currentLocation: r("Delhi / Bangalore"),
      locationNote: r("No hesitation, already in HSR most of the year"), jobSearchStatus: r("Actively looking"),
      extra: { "Are you willing to WFO from HSR, Bangalore?": r("Yes") },
    },
  },
  {
    slug: "rahul-jain", name: "Rahul Jain", job: "bruno", status: "Completed all info", resume: "rahul-jain.pdf", minutes: "8m 30s",
    transcript: `Recruiter: Yeah, hi Rahul. This is Harsh from Weekday calling on behalf of a company called Bruno for a product manager role. Is this a good time to talk?
Candidate: Yes, it's a good time.
Recruiter: Yeah, yeah. Um. So yeah, this is just a screening call, not a technical interview. Just wanted to know, uh, bit about you, and like I'll just straight up ask questions. So, um, like, what is your current company?
Candidate: Currently working at Dyanap Technologies as a product owner.
Recruiter: All right, and what is your notice period in that company?
Candidate: My notice period is forty five days, sir.
Recruiter: All right. Is it like negotiable?
Candidate: Yes, it is now possible.
Recruiter: Okay. Um, do you have any idea by how much can you negotiate it down to? Like, if possible, like if you could give it a number.
Candidate: I can get it negotiated down to thirty days.
Recruiter: All right, and I mean, can you let me know the reason for your switch as well?
Candidate: Um, I am looking for career growth and better opportunities to work on a product which users are actually using. And like currently, the products we really work on are not really something that we can track for the real users.
Recruiter: So, like in your current company, who are your end users? Is it a B2B company or a B2C company?
Candidate: Correct. So my current company is a service-based company. So basically, we have multiple clients who want to build digital products. So, like, I want to get into a product-based company where we are working on in-house products. We have real users. We are working on improving the product based on the feedback. Overall analytics and everything.
Recruiter: All right, got this. And like, what made you apply to Bruno? Or was it like you were applying everywhere?
Candidate: I was looking for the opportunities. I just found Bruno.
Recruiter: Okay, okay, got it. Fair. And may I ask you your current comp?
Candidate: Okay, I am currently 8.3 LPA, which is fixed.
Recruiter: Okay, and is there any variable bonus or ESOPs?
Candidate: No, nothing is there.
Recruiter: All right, got it. And like, what do you expect, um, from your next comp?
Candidate: Something around sixteen as my next compensation.
Recruiter: All right. So, like, it would be great if you could also elaborate on, like, as to why are you looking for such a great hike? It's actually a hundred percent hike.
Candidate: Right, it's a hundred percent hike. Yeah.
Recruiter: So, where are you currently based?
Recruiter: Oh, and you're working remotely. Okay. And um, do you have any offers in hand at the moment?
Candidate: Um, not any in hand, but one is in the pipeline.
Recruiter: Okay, got it. And, uh, like, have you gone through Bruno's website or LinkedIn page by any chance?
Candidate: Um. Not yet. But after this call, I will definitely do.
Recruiter: Yeah, yeah, definitely do that because we'll be like sharing your profile forward. And yeah, I think everything looks fine.
Candidate: Is Weekday a hiring agency or something?
Recruiter: Oh, Weekday. Ah, like what we do is we help other companies hire the best candidates for them. So we do the initial screening, get the candidates' intent, and then we share the profiles with them. And the company also asks for a set of questions for the screening. You could look up Weekday. It's a YC backed company.
Recruiter: Yeah, we serve companies globally, and we recruit candidates across India and the US particularly. So you could apply at Weekday, the list of opportunities, and we'll be doing the screening for you.
Recruiter: I would recommend you explore Weekday's website. There is a WhatsApp agent that helps you search job opportunities based on your profile.
Candidate: All right, I will do that.
Recruiter: All right, and do go through Bruno's page once. All right then. Thank you.`,
    answers: {
      currentCompany: r("Dyanap Technologies (Product Owner)"), noticePeriod: r("45 days"), npNegotiable: r("Yes"), npNegotiableTo: r("30 days"),
      whySwitch: r("career growth; service-based company now, wants a product company with in-house products and real users"),
      whyThisOpportunity: r("was exploring opportunities and came across Bruno"), ctcFixed: r("8.3"), ctcVariable: r("0"), ctcEsops: r("0"),
      expectedCtc: r("16 LPA"), hikeReason: r("relocating to Bangalore; current salary below market for his skill set"), offers: r("No, one in pipeline"),
      seenCompanyPage: r("No, asked him to go through"), commsRating: r("7"), currentLocation: r("Jaipur"),
      locationNote: r("Willing to relocate, hike expectation tied to the move"), jobSearchStatus: r("Actively looking"),
      extra: { "Are you willing to WFO from HSR, Bangalore?": r("Yes, willing to relocate from Jaipur") },
    },
  },
  {
    slug: "subhash-mohanty", name: "Subhash Mohanty", job: "cube84", status: "Completed all info", resume: "subhash-mohanty.pdf", minutes: "6m 49s",
    transcript: `Recruiter: Hello. Hello. Yeah, is this Subhash?
Candidate: Yeah.
Recruiter: Yeah, this is Harsh from Weekday. I'm calling on behalf of Cube eighty four for a service delivery leader role. So, is this a good time to talk?
Candidate: Yes.
Recruiter: Although this is just a screening call, not a technical interview, so I would like to ask you a couple of questions. First would be, um, what is your current company?
Candidate: Zensar Technologies.
Recruiter: All right, and how much would be your notice period?
Candidate: Notice period is two months.
Recruiter: All right, and is it negotiable? If possible, like, how much can you negotiate on the notice period? Like, if you could bring it down to a month or something.
Candidate: Yeah, that I need to discuss with my supervisor, maybe to a month or something. I can try for that.
Recruiter: Okay. Also, um, so why have you been looking for a switch?
Candidate: Yeah, so I'm also looking for a better opportunity. Delivery lead role. Right now, what I'm doing is senior project manager.
Recruiter: All right. So here you are a project manager.
Candidate: I am a senior project manager. Project managers report to me.
Recruiter: All right, got it. And, um, can I know your current CTC?
Candidate: My current CTC is forty nine.
Recruiter: Okay, and um, what's the split between fixed, variable, and ESOPs?
Candidate: Forty four is fixed and five lakhs is variable.
Recruiter: All right. Okay, got it. And what's your expectations from your next salary?
Candidate: It would be around sixty-five.
Recruiter: Okay, sixty-five is um like fifty percent hike, right? Or 30% hike?
Candidate: I'm currently around fifty, forty nine. Yeah, thirty percent hike I am looking for.
Recruiter: Okay. And do you have any offers in hand? And if you're looking for an opportunity actively or just passively?
Candidate: No, I am looking actively. There are some conversations going on, but not as such a deal.
Recruiter: Okay, got it. And um, have you gone through this company's website or LinkedIn by any chance?
Candidate: Give me a chance and I'll go through it.
Recruiter: So this company is like they provide CRM optimization solutions to other enterprises. They provide them with AI automations and optimizations in their HubSpot or Salesforce. Um, yeah. So just the last couple of questions. Um, what's your current location?
Candidate: Current location is Bangalore.
Recruiter: Okay, got it. And would you be okay to work from office in Chennai for this role?
Candidate: I'm only looking in Bangalore.
Recruiter: So you're only looking for opportunities in Bangalore.
Candidate: Yes.
Recruiter: Okay, got it. And, uh, like, how many people report to you currently? Like, how many senior delivery managers or directors report to you currently?
Candidate: Currently, I am managing five projects, so around thirty-eight people report to me.
Recruiter: All right. And yeah, I think that's pretty much it. I'll share your profile with the company and let them know that you are looking for an opportunity in Bangalore. And furthermore, you could also go to Weekday and apply to opportunities in Bangalore, and we'll again screen your profile.
Candidate: Okay, if you can send me any opportunity, I will go there. Send me the link. I will fill that up.
Recruiter: All right, all right, got it. Okay, thank you so much.
Candidate: Thank you.`,
    answers: {
      currentCompany: r("Zensar Technologies"), noticePeriod: r("60 days"), npNegotiable: r("Yes"), npNegotiableTo: r("30 days (needs to check with supervisor)"),
      whySwitch: r("looking for a better opportunity, wants a delivery lead role"), ctcFixed: r("44"), ctcVariable: r("5"), ctcEsops: r("0"),
      expectedCtc: r("65 LPA"), hikeReason: r("looking for ~30% hike, negotiable"), offers: r("No, actively looking, some conversations ongoing"),
      seenCompanyPage: r("No, asked him to go through"), commsRating: r("6"), currentLocation: r("Bangalore"),
      locationNote: r("Not open to Chennai, only looking for Bangalore roles"), jobSearchStatus: r("Actively looking"),
      extra: {
        "Okay with work from office from chennai location?": r("No, not open to relocate (Bangalore only)"),
        "How many directors or senior delivery managers report to you directly? Give exact number and their designation.": r("Managing 5 projects, ~38 people; project managers report to him"),
        "COmmunication rating - be very critical": r("6"),
      },
    },
  },
  {
    slug: "kiran-patil", name: "Kiran Patil", job: "drinkprimeDevops", status: "Completed all info", resume: "kiran-patil.pdf", minutes: "3m 46s",
    caller_notes: "Start of the call was not recorded",
    transcript: `Candidate: I know, and my past company was Orange Solutions. There I worked as a DevOps engineer, senior DevOps.
Recruiter: Okay, so since you're freelancing, so you could join immediately, right?
Candidate: No problem. Actually, right now I was not handling any project.
Recruiter: Okay, okay. And why is this? Uh, like, why are you looking for a switch?
Candidate: I am looking for the permanent stable role. I left my previous company because of my loans and all, I started working as a freelancer.
Recruiter: Okay, okay, got it. And like, what made you look into this opportunity at DrinkPrime?
Recruiter: Okay. And like, what is your CTC? Um, like, if you could tell your current income or your previous company CTC.
Recruiter: Okay, okay, got it. That works. And how much are you expecting? Okay, twenty four to twenty eight. And like, is there any reason for this hike?
Candidate: Uh, there is no specific reason because of inflation and everything. In the outside market for DevOps engineer, DevOps lead, they are providing this much of salary. So because of it, I asked for this.
Recruiter: Yeah, it's fair. And do you have any offers in hand?
Recruiter: Okay, and I am assuming you went through the company's website and LinkedIn.
Candidate: Oh yes, I was not searching much.
Recruiter: Yeah, definitely do that because we'll share your profile forward as well. Okay, and um, what's your current location?
Recruiter: Okay, you're in Bangalore, and so you would be comfortable working in a hybrid role in Bangalore itself, right?
Candidate: Yes, yes, yes, yes.
Recruiter: Okay. And also, which cloud service do you work on primarily, or are you comfortable across all?
Candidate: Uh no, actually majorly I work with the AWS cloud and also I work with the GCP cloud as well. So I am more proficient in AWS.
Recruiter: Okay. Okay, got it. Yeah, I think that's enough, and I'll share your profile forward, and we'll get back to you.
Candidate: Sure, sure. Okay, thank you.`,
    answers: {
      currentCompany: r("Freelancer (no active client currently), actively looking"), noticePeriod: r("Immediate"), npNegotiable: r("N/A"),
      whySwitch: r("quit previous role due to family emergency, started freelancing; wants a permanent stable role"),
      ctcFixed: r("16"), ctcVariable: r("2"), ctcEsops: r("0"), expectedCtc: r("24-28 LPA"), hikeReason: r("no specific reason, market standard"),
      offers: r("No, one in pipeline"), seenCompanyPage: r("Yes"), commsRating: r("7"), currentLocation: r("Bangalore"),
      locationNote: r("No hesitation, based in Bangalore"), jobSearchStatus: r("Actively looking"),
      extra: { "Okay with Hybrid Bangalore?": r("Yes"), "Which cloud do you work on primarily?": r("AWS primarily, also GCP; Azure interface knowledge") },
    },
  },
  {
    slug: "moumita-sen", name: "Moumita Sen", job: "drinkprimeDevops", status: "Completed all info", resume: "moumita-sen.pdf", minutes: "4m 59s",
    transcript: `Candidate: Hello?
Recruiter: Hello, yes, is this Moumita?
Candidate: Haan, Moumita.
Recruiter: Okay. This is Harsh from Weekday calling on behalf of DrinkPrime, uh, for a DevOps lead role. Is this a good time to talk?
Candidate: Ya, ya. Please, ya.
Recruiter: Yeah. Alright. So, um, although this is just a screening call, not a technical interview, I would like to ask a couple of questions. So, like, what's your current company, and for how long have you been working in it?
Candidate: I'm in Oracle at the moment, and I've been working with Oracle for 2.5 years now.
Recruiter: Alright. And, uh, is there any reason you're looking for a switch right now?
Candidate: Um, not specifically, but, like, uh, my one reason would be that I feel like I'm not able to utilize all my technical expertise in the current role that I'm in in Oracle, so that is why I'm looking for a change. Otherwise, nothing much specifically.
Recruiter: Alright. So are you, like, actively looking for a switch, or just passively applying?
Candidate: No, not very actively. I'm just, like, uh, like, cool with the interviewing, so.
Recruiter: Alright, got it. And, uh, how much is your notice period?
Candidate: It's 1 month, officially.
Recruiter: Okay. And, uh, is it negotiable by any chance?
Candidate: Um, I don't think they'll negotiate. I mean, it's already 1 month. I'm not sure if it's negotiable, but yeah, mostly it won't be, as far as I know.
Recruiter: Yeah, yeah. No, no, 30 days also works. And, uh, like, uh, what made you apply to DrinkPrime, though?
Candidate: Um, I was actually reached out by an HR for this.
Recruiter: Okay. So did you read about them a bit?
Candidate: Yes, yes. I did look up the company, and yeah, I'm very much interested.
Recruiter: Alright, got it. And may I ask your current CTC?
Candidate: Yeah. My current CTC is, uh, 17 LPA per annum, and it's fully fixed.
Recruiter: And, uh, what are you expecting from your next comp?
Candidate: Uh, I'm expecting around 27 LPA.
Recruiter: Alright. So 27 is like a 50% hike. And, um, like, any reason behind it?
Candidate: Yeah, because this is a DevOps lead role, and I do understand that there would be much more, um, like, uh, ownership required in this role, and also much more things that I would have to bring to the table. And also, I am seasoned in both SRE responsibilities as well as DevOps responsibilities, you can see from my resume that I have experience in both, so I feel like I can, uh, you know, give a lot to the role.
Recruiter: Yeah, yeah, sounds fair. And, uh, do you have any offers in hand at the moment?
Candidate: No, no. Not at the moment.
Recruiter: Alright, got it. And, uh, what's your current location?
Candidate: Actually, uh, like, I've been working from home for the past 2-3 months, but before this it was in Bangalore, hybrid. But I'm open to, like, relocation or anything. That won't be an issue.
Recruiter: Okay, okay, got it. Yeah, the role is in Bangalore only, so it would be a hybrid role, but you'll have to move again to Bangalore.
Candidate: Yeah, yeah. That won't be an issue. Yeah.
Recruiter: Yeah. Alright. And, uh, like, in cloud, what platform do you have most experience in? Is it AWS, Azure, or GCP?
Candidate: Uh, I have worked across all the three that you have mentioned, and currently in Oracle, since Oracle has their own cloud service already, we are working on OCI at the moment. But prior to Oracle, in my experiences, I have mostly worked on AWS.
Recruiter: Alright, sounds fair. I'll share your profile forward with the company, and we'll get back to you regarding this.
Candidate: Sure, Harsh. Thanks a lot, yeah.`,
    answers: {
      currentCompany: r("Oracle (SRE, 2.5 yrs)"), noticePeriod: r("30 days"), npNegotiable: r("No"),
      whySwitch: r("not able to utilise full technical expertise in current role"), whyThisOpportunity: r("approached by HR; researched DrinkPrime and is interested"),
      ctcFixed: r("17"), ctcVariable: r("0"), ctcEsops: r("0"), expectedCtc: r("27 LPA"), hikeReason: r("lead role with more ownership; experienced in both SRE and DevOps"),
      offers: r("No"), seenCompanyPage: r("Yes"), currentLocation: r("WFH (past 2-3 months), previously Bangalore (hybrid)"),
      locationNote: r("No hesitation, open to relocating back to Bangalore"), jobSearchStatus: r("Passively looking"),
      extra: { "Okay with Hybrid Bangalore?": r("Yes, open to relocate"), "Which cloud do you work on primarily?": r("OCI currently at Oracle, mostly AWS before; also Azure, GCP") },
    },
  },
  {
    slug: "swathi-reddy", name: "Swathi Lakshmi Reddy", job: "applix", status: "Completed all info", resume: "swathi-reddy.pdf", minutes: "3m 15s",
    caller_notes: "Recording started mid-call (from CTC onwards)",
    transcript: `Candidate: Based upon the role and the responsibilities for technical growth.
Recruiter: And may I know your current CTC?
Recruiter: Okay, and how much is what's the split? Like between fixed and performance.
Candidate: Yeah, yeah, thirty two is fixed and remaining three is variable.
Recruiter: And how much are you expecting from the next company?
Candidate: Yeah, I'm expecting somewhere around fifty LPA.
Recruiter: Okay, and is there any reason you're looking for a thirty to forty percent hike?
Candidate: Uh, yeah, actually, I'm looking as per market standards.
Recruiter: Yeah. And do you have any offers in hand at the moment?
Candidate: I don't have any offers, but I have few of the interviews in pipeline for technical rounds and manager rounds.
Recruiter: All right. And did you go through Applix AI's website or LinkedIn by any chance?
Candidate: Yeah, I've gone through LinkedIn and the job description, but I haven't seen the website yet.
Recruiter: Alright, alright. Yeah, that's fair. Um, just a few questions more. Um, what's your current location?
Candidate: Current location is Hyderabad.
Recruiter: Okay, yeah, it's in Hyderabad. This opportunity is in Hyderabad as well, but, if it's in Bangalore, would you be willing to relocate?
Candidate: Uh, no, actually, uh, I prefer Hyderabad.
Recruiter: Okay. Okay, okay, got it. And just a couple questions: Have you like used Snowflake?
Candidate: Yeah, I do have experience on Snowflake data warehouse.
Recruiter: Okay, and how much would you like to rate it out of ten?
Candidate: I would rate around a seven, seven out of ten.
Recruiter: Okay, got it. Yeah, sounds fair. Everything sounds cool. I'll share your profile forward, and we'll get back to you.`,
    answers: {
      currentCompany: r("PepsiCo GBS, Hyderabad (since Oct 2023)"), noticePeriod: r("90 days"), npNegotiable: r("Not sure"),
      whySwitch: r("looking for technical growth; not actively looking"), whyThisOpportunity: r("read the JD and LinkedIn, looking forward to the interview"),
      ctcFixed: r("32"), ctcVariable: r("3"), ctcEsops: r("0"), expectedCtc: r("50 LPA"), hikeReason: r("market standards"),
      offers: r("No; a few interviews in pipeline (technical & manager rounds)"), seenCompanyPage: r("Gone through LinkedIn and JD, not the website yet"),
      currentLocation: r("Hyderabad"), locationNote: r("Prefers Hyderabad, not open to relocating to Bangalore"), jobSearchStatus: r("Passively looking"),
      extra: {
        "are you willing to WFO in Hyderabad (preferred) or Blr?": r("Yes for Hyderabad; not open to Bangalore"),
        "rate your experience with snowflake on a scale of 1 to 10?": r("7/10"),
      },
    },
  },
  {
    slug: "praveen-gade", name: "Praveen Kumar Gade", job: "compound", status: "Completed all info", resume: "praveen-gade.pdf", minutes: "5m 13s",
    events: [["call_started", "Call started"], ["call_ended", "Call ended · 4m 25s · candidate busy, asked for a callback in an hour"]],
    transcript: `Recruiter: Hello. Yeah, is this Praveen? Yeah, we had connected a while back.
Recruiter: Yeah, so this is regarding the opportunity at Compound Express for a software engineering role, so full stack role. And yeah, this is just a screening call, so I would like to ask you a couple of questions. So yeah, what's your current company and how long you've been working here, and the reason for you to look for a switch at the moment?
Candidate: Yeah, the current company is, I mean, RSG Info Solution that's been ended on March twelfth, twenty twenty six, and the reason being here is that the project has been ended and I mean, yeah, as you all know the situation, right?
Recruiter: Okay, so are you serving notice or is it over?
Candidate: No, no. It's it's been finished and immediate joiner.
Recruiter: Okay, okay. Um, can you again name your current company? I did not get it.
Candidate: Uh, it's RSNG Info Solutions, and the client is Cigna Healthcare.
Recruiter: Okay, okay. So it's a service-based company. Okay, got it. And um, so you're an immediate joiner, I'm assuming. And how much is your current compensation?
Candidate: Yeah, it's a 20 LPA.
Recruiter: Okay, how much is fixed and variable? Is there any split?
Candidate: No, no, it's fixed.
Recruiter: Okay, everything's fixed. And what are you looking for in terms of comp?
Candidate: Uh, I mean, like twenty six to twenty eight LPA.
Recruiter: Okay, and is there any reason behind you looking for a hike at the moment?
Candidate: Hmm, I mean, after I mean, really look for a change.
Recruiter: Yeah, yeah. No, it's just that considering you joined the company in March, you must have gotten a raise there as well.
Candidate: Uh, so I did not get that.
Recruiter: Ah, like you joined this company RSG in March 2026, right?
Candidate: No, no, not joined. I mean, it's been ended in March.
Recruiter: Okay, okay, okay, got it. And, uh, do you have any offers in hand at the moment?
Recruiter: Okay. Yeah. And did you go through this company's website or JD or LinkedIn?
Candidate: Yeah, yeah. I mean, I've gone through the company Compound Express. Jira, AWS, Java 21, all these I have been working with in the last project.
Recruiter: All right, sounds good. And what's your current location?
Candidate: I mean, Hyderabad.
Recruiter: All right. And how much would you rate yourself on a scale of one to five in Java?
Recruiter: All right. And are you comfortable with both backend and frontend?
Candidate: Um, I mean, mostly my expertise is backend.
Recruiter: All right, got it. And yeah, everything sounds great. I'll push your profile forward, and we'll get back to you.
Candidate: Yes, thanks. Thanks for the phone call.`,
    answers: {
      currentCompany: r("RSNG Info Solutions (client: Cigna), 10 months, left March 2026"), noticePeriod: r("Immediate"), npNegotiable: r("N/A"),
      whySwitch: r("project ended, not working currently"), whyThisOpportunity: r("tech stack (Java 21, AWS) matches his last project"),
      ctcFixed: r("20"), ctcVariable: r("0"), ctcEsops: r("0"), expectedCtc: r("26-28 LPA"), hikeReason: r("market standard, no raise at last company"),
      offers: r("No"), seenCompanyPage: r("Yes"), commsRating: r("8"), currentLocation: r("Hyderabad"), locationNote: r("No hesitation"),
      jobSearchStatus: r("Actively looking"),
      extra: {
        "Whats your split % between backend and frontend?": r("Mostly backend, some frontend"),
        "Rate yourself on a scale of 5 on Java? How long have you used it for?": r("4/5, ~6 years"),
      },
    },
  },
  {
    slug: "shalini-rao", name: "Shalini Rao", job: "drinkprimeTpm", status: "Resume follow up", resume: null, minutes: "4m 20s",
    caller_notes: "Info collected; asked to email resume by EOD",
    events: [["call_started", "Call started"], ["call_ended", "Call ended · 0m 40s · at a family event, asked to talk later"]],
    transcript: `Candidate: My work is measurement calibration and diagnostics of ECUs. So based on the requirement from the OEMs, we work on the development and testing of these devices. And since the last four years, I have moved to the management side, that is took over the Scrum Master role initially, starting with one team, just the testing team, and then gradually took up the development team as well. So currently, I have two teams with me, one development and one testing, each consisting of 10 to 12 members.
Recruiter: All right.
Candidate: Yeah, and I'm looking to move to some other organization because currently in my organization, due to restructuring and reorganizing, the career growth or potential career growth in the management side is kind of saturated. So I would either have to shift to a technical side or look for something else.
Recruiter: So, are you like serving notice at the moment?
Candidate: No, no, not right now.
Recruiter: Okay, and how much is your notice period?
Candidate: The notice period is ninety days, but I think it is negotiable.
Recruiter: All right, and like if it's negotiable, how much can you get it down to? Just an approximate.
Candidate: 60 days.
Recruiter: All right. And what made you look for this opportunity at DrinkPrime?
Candidate: Uh, actually, I received an email and also a WhatsApp communication about this opening. So I wanted to know more about it. It had mentioned technical project manager, so I'm not quite sure if it fits both of our expectations. I'm not looking into going to the technical side much, but mostly on the management side. But I would like to know better about the opportunity.
Recruiter: And how much is your current CTC?
Candidate: My current CTC is eighteen lakhs per annum with a retention bonus of four lakhs for the last two years. So that would be like twenty two.
Recruiter: And so your fixed is eighteen, right?
Candidate: Mm, yeah, fixed.
Recruiter: And how much are you expecting from the next role?
Candidate: Uh, twenty-five at least.
Recruiter: All right. Yeah, sounds fair. And do you have any offers in hand at the moment? And if you're looking for opportunities actively?
Candidate: I'm looking for opportunities actively right now. I don't have any offers.
Recruiter: All right, and I just hope that you also go through DrinkPrime's LinkedIn and website once because we'll be sharing your profile forward.
Candidate: Okay. Of course, sure. And may I know more about this opportunity? Where are you located? Which location? And is it like hybrid or in office?
Recruiter: Bangalore and it will be hybrid. I'm assuming that would be okay for you.
Candidate: Yes, and where exactly in Bangalore?
Recruiter: Um, I think it's in the Greater Bengaluru area, but I'm not sure because we'll have to check this up with the company. We usually screen candidates for hiring for these companies, and this is one of our clients.
Recruiter: And yes, everything seems fine. So yeah, sure. I'll move your profile forward, and we'll get back to you regarding this.
Candidate: Sure. Thank you so much. Have a nice day.`,
    answers: {
      currentCompany: r("Bosch (since 2017)"), noticePeriod: r("90 days"), npNegotiable: r("Yes"), npNegotiableTo: r("60 days"),
      whySwitch: r("management career growth saturated due to restructuring"), whyThisOpportunity: r("received email and WhatsApp about the opening, wanted to know more"),
      ctcFixed: r("18"), ctcVariable: r("4"), ctcEsops: r("0"), expectedCtc: r("25 LPA"), offers: r("No, actively looking"),
      seenCompanyPage: r("No, asked her to go through"), commsRating: r("8.5"), currentLocation: r("Bangalore"),
      locationNote: r("Asked about exact office location and work mode, okay with hybrid"), jobSearchStatus: r("Actively looking"),
      extra: { "Okay with Bangalore Hybrid?": r("Yes"), "Ceremonies followed in PM -Agile etc.?": r("Agile/Scrum") },
    },
  },
  {
    slug: "varun-mehta", name: "Varun Mehta", job: "drinkprimeTpm", status: "Call scheduled for later", resume: null, minutes: "0m 50s",
    caller_notes: "Busy; asked for a call back in half an hour",
    events: [["call_started", "Call started"], ["call_ended", "Call ended · 0m 50s · asked to call back in 30 min"]],
  },
  // Resumes on file, not yet called
  { slug: "sohini-basu", name: "Sohini Basu", job: "bruno", status: "To be called", resume: "sohini-basu.pdf" },
  { slug: "aditya-mishra", name: "Aditya Mishra", job: "bruno", status: "To be called", resume: "aditya-mishra.pdf" },
  { slug: "nikhil-verma", name: "Nikhil Verma", job: "bruno", status: "To be called", resume: "nikhil-verma.pdf" },
  { slug: "rohit-deshpande", name: "Rohit Deshpande", job: "drinkprimeDevops", status: "To be called", resume: "rohit-deshpande.pdf" },
];
