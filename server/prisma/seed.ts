import "dotenv/config";
import bcrypt from "bcryptjs";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { FundingType, PrismaClient, StudyLevel, type Prisma } from "@prisma/client";

const pool = new pg.Pool({ connectionString: process.env["DATABASE_URL"] });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

// ---------------------------------------------------------------
// ข้อมูลตัวอย่าง: ผู้ใช้ 2 คน + ทุนการศึกษา 44 ทุน
// (ข้อมูลทุนเป็นข้อมูลตัวอย่างเพื่อการศึกษา ควรตรวจสอบรายละเอียดล่าสุดจากเว็บไซต์ทางการ)
// ---------------------------------------------------------------

interface SeedUser {
  username: string;
  email: string;
  password: string;
}

interface SeedScholarship {
  title: string;
  provider: string;
  description: string;
  eligibility: string;
  country: string;
  level: StudyLevel;
  fieldOfStudy: string;
  fundingType: FundingType;
  amount: string | null;
  deadline: string; // YYYY-MM-DD
  applyUrl: string;
}

const users: SeedUser[] = [
  { username: "scholarhub_admin", email: "admin@scholarhub.dev", password: "Admin1234!" },
  { username: "demo_student", email: "demo@scholarhub.dev", password: "Demo1234!" },
];

const { BACHELOR, MASTER, DOCTORAL, HIGH_SCHOOL, SHORT_COURSE } = StudyLevel;
const { FULL, PARTIAL, TUITION_WAIVER, LIVING_STIPEND, RESEARCH_GRANT } = FundingType;

// ทุน 40 รายการแรกเป็นของ admin, 4 รายการสุดท้ายเป็นโพสต์ของ demo_student
const adminScholarships: SeedScholarship[] = [
  {
    title: "Chevening Scholarships",
    provider: "UK Foreign, Commonwealth & Development Office",
    description: "ทุนรัฐบาลสหราชอาณาจักรสำหรับผู้มีศักยภาพเป็นผู้นำ ศึกษาปริญญาโท 1 ปีในมหาวิทยาลัยใดก็ได้ในสหราชอาณาจักร ครอบคลุมค่าเล่าเรียน ค่าครองชีพ และตั๋วเครื่องบินไป-กลับ",
    eligibility: "สัญชาติไทย จบปริญญาตรี มีประสบการณ์ทำงานอย่างน้อย 2 ปี (2,800 ชั่วโมง) และกลับมาทำงานในประเทศอย่างน้อย 2 ปีหลังจบการศึกษา",
    country: "United Kingdom", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ครอบคลุมค่าเล่าเรียนและค่าครองชีพเต็มจำนวน", deadline: "2027-11-04", applyUrl: "https://www.chevening.org/",
  },
  {
    title: "Fulbright Thai Graduate Scholarship",
    provider: "Thailand-U.S. Educational Foundation (TUSEF/Fulbright)",
    description: "ทุนศึกษาปริญญาโทหรือเอกในสหรัฐอเมริกา ส่งเสริมความเข้าใจระหว่างสองประเทศผ่านการแลกเปลี่ยนทางการศึกษา",
    eligibility: "สัญชาติไทย เกรดเฉลี่ยไม่ต่ำกว่า 3.00 มีผลสอบ TOEFL/IELTS และไม่ได้กำลังศึกษาหรือพำนักในสหรัฐอเมริกา",
    country: "United States", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน ค่าครองชีพ ประกันสุขภาพ และตั๋วเครื่องบิน", deadline: "2027-06-15", applyUrl: "https://www.fulbrightthai.org/",
  },
  {
    title: "MEXT Japanese Government Scholarship (Research Students)",
    provider: "Ministry of Education, Culture, Sports, Science and Technology (Japan)",
    description: "ทุนรัฐบาลญี่ปุ่นสำหรับนักศึกษาวิจัยระดับบัณฑิตศึกษา รวมค่าเล่าเรียน เงินเดือนรายเดือน และตั๋วเครื่องบิน",
    eligibility: "อายุไม่เกิน 34 ปี จบปริญญาตรี มีผลการเรียนดี และพร้อมเรียนภาษาญี่ปุ่น",
    country: "Japan", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "เงินเดือนประมาณ 144,000 เยน/เดือน + ค่าเล่าเรียน", deadline: "2027-05-20", applyUrl: "https://www.studyinjapan.go.jp/en/",
  },
  {
    title: "MEXT Undergraduate Scholarship",
    provider: "Ministry of Education, Culture, Sports, Science and Technology (Japan)",
    description: "ทุนรัฐบาลญี่ปุ่นระดับปริญญาตรี 5 ปี (รวมเรียนภาษา 1 ปี) สำหรับนักเรียนที่จบมัธยมปลาย",
    eligibility: "อายุ 17-25 ปี จบหรือกำลังจะจบมัธยมศึกษาปีที่ 6 และผ่านการสอบข้อเขียนของสถานทูต",
    country: "Japan", level: BACHELOR, fieldOfStudy: "Engineering & Technology", fundingType: FULL,
    amount: "เงินเดือนประมาณ 117,000 เยน/เดือน + ค่าเล่าเรียน", deadline: "2027-05-31", applyUrl: "https://www.studyinjapan.go.jp/en/",
  },
  {
    title: "DAAD Development-Related Postgraduate Courses",
    provider: "German Academic Exchange Service (DAAD)",
    description: "ทุนปริญญาโทในเยอรมนีสำหรับผู้ทำงานด้านการพัฒนา หลักสูตรที่เกี่ยวข้องกับเศรษฐกิจ สิ่งแวดล้อม วิศวกรรม และสาธารณสุข",
    eligibility: "จบปริญญาตรีไม่เกิน 6 ปี มีประสบการณ์ทำงานที่เกี่ยวข้องอย่างน้อย 2 ปี",
    country: "Germany", level: MASTER, fieldOfStudy: "Social Sciences", fundingType: FULL,
    amount: "934 ยูโร/เดือน + ประกันสุขภาพ + ค่าเดินทาง", deadline: "2027-08-31", applyUrl: "https://www.daad.de/en/",
  },
  {
    title: "DAAD Research Grants – Doctoral Programmes",
    provider: "German Academic Exchange Service (DAAD)",
    description: "ทุนวิจัยระดับปริญญาเอกในเยอรมนี ทั้งแบบเรียนเต็มเวลาและแบบ sandwich",
    eligibility: "จบปริญญาโท มีหัวข้อวิจัยและอาจารย์ที่ปรึกษาฝั่งเยอรมนียินดีรับ",
    country: "Germany", level: DOCTORAL, fieldOfStudy: "Natural Sciences", fundingType: RESEARCH_GRANT,
    amount: "1,300 ยูโร/เดือน", deadline: "2027-10-15", applyUrl: "https://www.daad.de/en/",
  },
  {
    title: "Erasmus Mundus Joint Masters",
    provider: "European Commission",
    description: "หลักสูตรปริญญาโทร่วมที่เรียนอย่างน้อย 2 ประเทศในยุโรป ทุนครอบคลุมค่าเล่าเรียน ค่าเดินทาง และค่าครองชีพ",
    eligibility: "จบปริญญาตรี สมัครตรงกับหลักสูตร Erasmus Mundus ที่สนใจ (เลือกได้สูงสุด 3 หลักสูตร)",
    country: "European Union", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "1,400 ยูโร/เดือน + ค่าเล่าเรียน", deadline: "2027-01-15", applyUrl: "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en",
  },
  {
    title: "Australia Awards Scholarships",
    provider: "Department of Foreign Affairs and Trade (Australia)",
    description: "ทุนรัฐบาลออสเตรเลียสำหรับปริญญาโทและเอก มุ่งพัฒนาผู้นำในภูมิภาคอินโด-แปซิฟิก",
    eligibility: "สัญชาติของประเทศที่ร่วมโครงการ อายุ 18 ปีขึ้นไป และไม่ได้มีถิ่นพำนักถาวรในออสเตรเลีย",
    country: "Australia", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ค่าครองชีพ + ตั๋วเครื่องบิน", deadline: "2027-04-30", applyUrl: "https://www.dfat.gov.au/people-to-people/australia-awards",
  },
  {
    title: "Global Korea Scholarship (GKS) – Graduate",
    provider: "National Institute for International Education (Korea)",
    description: "ทุนรัฐบาลเกาหลีใต้ระดับปริญญาโท-เอก รวมเรียนภาษาเกาหลี 1 ปี",
    eligibility: "อายุไม่เกิน 40 ปี เกรดเฉลี่ยไม่ต่ำกว่า 80% และไม่เคยได้รับทุนรัฐบาลเกาหลีมาก่อน",
    country: "South Korea", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "1,000,000 วอน/เดือน + ค่าเล่าเรียน", deadline: "2027-03-15", applyUrl: "https://www.studyinkorea.go.kr/",
  },
  {
    title: "Global Korea Scholarship (GKS) – Undergraduate",
    provider: "National Institute for International Education (Korea)",
    description: "ทุนปริญญาตรีในเกาหลีใต้สำหรับนักเรียนต่างชาติ รวมเรียนภาษาเกาหลีก่อนเข้ามหาวิทยาลัย",
    eligibility: "อายุไม่เกิน 25 ปี จบมัธยมปลาย เกรดเฉลี่ยไม่ต่ำกว่า 80%",
    country: "South Korea", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "900,000 วอน/เดือน + ค่าเล่าเรียน", deadline: "2027-10-01", applyUrl: "https://www.studyinkorea.go.kr/",
  },
  {
    title: "Chinese Government Scholarship (CSC)",
    provider: "China Scholarship Council",
    description: "ทุนรัฐบาลจีนสำหรับศึกษาระดับปริญญาตรี โท และเอก ในมหาวิทยาลัยชั้นนำของจีน",
    eligibility: "สุขภาพแข็งแรง ไม่มีสัญชาติจีน และมีคุณวุฒิตามระดับที่สมัคร",
    country: "China", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "3,000 หยวน/เดือน + ค่าเล่าเรียน + หอพัก", deadline: "2027-03-31", applyUrl: "https://www.campuschina.org/",
  },
  {
    title: "Swedish Institute Scholarships for Global Professionals",
    provider: "Swedish Institute",
    description: "ทุนปริญญาโทในสวีเดนสำหรับผู้มีประสบการณ์ทำงานและภาวะผู้นำ เน้นการพัฒนาที่ยั่งยืน",
    eligibility: "มีประสบการณ์ทำงานอย่างน้อย 3,000 ชั่วโมง และเป็นพลเมืองของประเทศที่มีสิทธิ์",
    country: "Sweden", level: MASTER, fieldOfStudy: "Agriculture & Environment", fundingType: FULL,
    amount: "12,000 โครนา/เดือน + ค่าเล่าเรียน", deadline: "2027-02-25", applyUrl: "https://si.se/en/apply/scholarships/",
  },
  {
    title: "Eiffel Excellence Scholarship",
    provider: "Campus France",
    description: "ทุนรัฐบาลฝรั่งเศสระดับปริญญาโทและเอก ด้านวิศวกรรม เศรษฐศาสตร์ การจัดการ กฎหมาย และรัฐศาสตร์",
    eligibility: "อายุไม่เกิน 25 ปี (ป.โท) หรือ 30 ปี (ป.เอก) ต้องสมัครผ่านสถาบันฝรั่งเศส",
    country: "France", level: MASTER, fieldOfStudy: "Business & Economics", fundingType: LIVING_STIPEND,
    amount: "1,181 ยูโร/เดือน", deadline: "2027-01-08", applyUrl: "https://www.campusfrance.org/en/eiffel-scholarship-program-of-excellence",
  },
  {
    title: "Holland Scholarship",
    provider: "Dutch Ministry of Education & Dutch Universities",
    description: "ทุนบางส่วนสำหรับนักศึกษานอกเขต EEA ที่เริ่มเรียนปริญญาตรีหรือโทในเนเธอร์แลนด์",
    eligibility: "ไม่มีสัญชาติในเขต EEA และไม่เคยศึกษาในเนเธอร์แลนด์มาก่อน",
    country: "Netherlands", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: PARTIAL,
    amount: "5,000 ยูโร (ปีแรก)", deadline: "2027-02-01", applyUrl: "https://www.studyinnl.org/finances/holland-scholarship",
  },
  {
    title: "New Zealand Manaaki Scholarships",
    provider: "Ministry of Foreign Affairs and Trade (New Zealand)",
    description: "ทุนรัฐบาลนิวซีแลนด์ระดับปริญญาโทและเอก มุ่งพัฒนาทักษะที่เกี่ยวข้องกับการพัฒนาประเทศ",
    eligibility: "พลเมืองของประเทศที่มีสิทธิ์ มีประสบการณ์ทำงานอย่างน้อย 2 ปี",
    country: "New Zealand", level: MASTER, fieldOfStudy: "Agriculture & Environment", fundingType: FULL,
    amount: "ค่าเล่าเรียน + 531 NZD/สัปดาห์", deadline: "2027-03-28", applyUrl: "https://www.nzscholarships.govt.nz/",
  },
  {
    title: "Vanier Canada Graduate Scholarships",
    provider: "Government of Canada",
    description: "ทุนปริญญาเอกที่มีชื่อเสียงของแคนาดา พิจารณาจากความเป็นเลิศทางวิชาการ ศักยภาพการวิจัย และภาวะผู้นำ",
    eligibility: "ได้รับการเสนอชื่อจากมหาวิทยาลัยในแคนาดา และกำลังศึกษาปริญญาเอกปีที่ 1-2",
    country: "Canada", level: DOCTORAL, fieldOfStudy: "Any Field", fundingType: RESEARCH_GRANT,
    amount: "50,000 CAD/ปี เป็นเวลา 3 ปี", deadline: "2027-11-01", applyUrl: "https://vanier.gc.ca/",
  },
  {
    title: "Singapore International Graduate Award (SINGA)",
    provider: "A*STAR, NUS, NTU & SUTD",
    description: "ทุนปริญญาเอกด้านวิทยาศาสตร์และวิศวกรรมในสิงคโปร์ ทำวิจัยร่วมกับสถาบันวิจัยชั้นนำ",
    eligibility: "จบปริญญาตรีเกียรตินิยมหรือปริญญาโท มีความสนใจด้านการวิจัย และมีทักษะภาษาอังกฤษดี",
    country: "Singapore", level: DOCTORAL, fieldOfStudy: "Engineering & Technology", fundingType: FULL,
    amount: "2,700 SGD/เดือน + ค่าเล่าเรียน", deadline: "2027-06-01", applyUrl: "https://www.a-star.edu.sg/Scholarships/for-graduate-studies/singapore-international-graduate-award-singa",
  },
  {
    title: "ASEAN Undergraduate Scholarship",
    provider: "Ministry of Education Singapore",
    description: "ทุนปริญญาตรีในมหาวิทยาลัยของสิงคโปร์สำหรับนักเรียนจากประเทศอาเซียน",
    eligibility: "สัญชาติประเทศสมาชิกอาเซียน มีผลการเรียนดีเยี่ยมและกิจกรรมนอกหลักสูตร",
    country: "Singapore", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + 5,800 SGD/ปี", deadline: "2027-03-01", applyUrl: "https://www.moe.gov.sg/",
  },
  {
    title: "Gates Cambridge Scholarship",
    provider: "Gates Cambridge Trust",
    description: "ทุนเต็มจำนวนสำหรับนักศึกษาต่างชาตินอกสหราชอาณาจักร เพื่อศึกษาระดับบัณฑิตศึกษาที่ University of Cambridge",
    eligibility: "สมัครเข้าศึกษาหลักสูตรบัณฑิตศึกษาเต็มเวลาที่ Cambridge มีผลการเรียนดีเยี่ยมและมุ่งมั่นพัฒนาสังคม",
    country: "United Kingdom", level: DOCTORAL, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + 20,000 ปอนด์/ปี", deadline: "2027-12-03", applyUrl: "https://www.gatescambridge.org/",
  },
  {
    title: "Rhodes Scholarship",
    provider: "Rhodes Trust",
    description: "ทุนระดับบัณฑิตศึกษาที่ University of Oxford สำหรับผู้มีความเป็นเลิศทางวิชาการและภาวะผู้นำ",
    eligibility: "อายุ 19-25 ปี จบปริญญาตรี และเป็นพลเมืองของประเทศ/ภูมิภาคที่มีโควตา",
    country: "United Kingdom", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ค่าครองชีพ", deadline: "2027-08-01", applyUrl: "https://www.rhodeshouse.ox.ac.uk/",
  },
  {
    title: "Swiss Government Excellence Scholarships",
    provider: "Federal Commission for Scholarships for Foreign Students (FCS)",
    description: "ทุนวิจัยระดับปริญญาเอกและหลังปริญญาเอกในมหาวิทยาลัยของรัฐสวิตเซอร์แลนด์",
    eligibility: "จบปริญญาโท มีอาจารย์ที่ปรึกษาในสวิสตอบรับ และเกิดหลังวันที่กำหนดของแต่ละปี",
    country: "Switzerland", level: DOCTORAL, fieldOfStudy: "Natural Sciences", fundingType: RESEARCH_GRANT,
    amount: "1,920 CHF/เดือน", deadline: "2026-11-15", applyUrl: "https://www.sbfi.admin.ch/",
  },
  {
    title: "Taiwan ICDF International Higher Education Scholarship",
    provider: "International Cooperation and Development Fund (Taiwan)",
    description: "ทุนศึกษาปริญญาตรี โท เอก ในหลักสูตรภาษาอังกฤษของมหาวิทยาลัยในไต้หวัน",
    eligibility: "พลเมืองของประเทศพันธมิตร มีสุขภาพดี และมีผลภาษาอังกฤษ",
    country: "Taiwan", level: MASTER, fieldOfStudy: "Agriculture & Environment", fundingType: FULL,
    amount: "ค่าเล่าเรียน + 15,000 TWD/เดือน", deadline: "2027-03-31", applyUrl: "https://www.icdf.org.tw/",
  },
  {
    title: "Hungary Stipendium Hungaricum",
    provider: "Tempus Public Foundation",
    description: "ทุนรัฐบาลฮังการีสำหรับปริญญาตรี โท เอก ครอบคลุมค่าเล่าเรียน ที่พัก และประกันสุขภาพ",
    eligibility: "ได้รับการเสนอชื่อจากหน่วยงานในประเทศที่มีข้อตกลงกับฮังการี",
    country: "Hungary", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + 43,700 HUF/เดือน + ที่พัก", deadline: "2027-01-15", applyUrl: "https://stipendiumhungaricum.hu/",
  },
  {
    title: "Türkiye Burslari Scholarships",
    provider: "Presidency for Turks Abroad and Related Communities",
    description: "ทุนรัฐบาลตุรกีทุกระดับการศึกษา รวมเรียนภาษาตุรกี 1 ปี",
    eligibility: "อายุไม่เกิน 21 ปี (ป.ตรี), 30 ปี (ป.โท), 35 ปี (ป.เอก) และมีผลการเรียนตามเกณฑ์",
    country: "Turkey", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + เงินรายเดือน + ที่พัก", deadline: "2027-02-20", applyUrl: "https://www.turkiyeburslari.gov.tr/",
  },
  {
    title: "ทุนรัฐบาล (ทุน ก.พ.) ศึกษาต่อต่างประเทศ",
    provider: "สำนักงาน ก.พ.",
    description: "ทุนรัฐบาลไทยสำหรับศึกษาต่อระดับปริญญาโท-เอกในต่างประเทศ ผู้รับทุนต้องกลับมาปฏิบัติราชการตามสัญญา",
    eligibility: "สัญชาติไทย อายุไม่เกิน 35 ปี เกรดเฉลี่ยตามที่กำหนดในแต่ละตำแหน่งทุน",
    country: "Thailand", level: MASTER, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าใช้จ่ายเต็มจำนวนตามระเบียบ", deadline: "2027-02-28", applyUrl: "https://www.ocsc.go.th/",
  },
  {
    title: "ทุนโครงการพัฒนาและส่งเสริมผู้มีความสามารถพิเศษทางวิทยาศาสตร์และเทคโนโลยี (พสวท.)",
    provider: "สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)",
    description: "ทุนต่อเนื่องตั้งแต่มัธยมปลายจนถึงปริญญาเอก สำหรับนักเรียนที่มีความสามารถพิเศษด้านวิทยาศาสตร์",
    eligibility: "นักเรียนชั้นมัธยมศึกษาปีที่ 3 ที่มีผลการเรียนวิทยาศาสตร์และคณิตศาสตร์ดีเยี่ยม",
    country: "Thailand", level: HIGH_SCHOOL, fieldOfStudy: "Natural Sciences", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ค่าใช้จ่ายรายเดือน", deadline: "2027-01-31", applyUrl: "https://www.dpst.ipst.ac.th/",
  },
  {
    title: "ทุนโครงการพัฒนากำลังคนด้านวิทยาศาสตร์ (JSTP)",
    provider: "สำนักงานพัฒนาวิทยาศาสตร์และเทคโนโลยีแห่งชาติ (สวทช.)",
    description: "โครงการพัฒนาอัจฉริยภาพทางวิทยาศาสตร์และเทคโนโลยีสำหรับเยาวชน ฝึกทำวิจัยกับนักวิจัยพี่เลี้ยง",
    eligibility: "นักเรียนมัธยมศึกษาที่มีความสนใจและความสามารถด้านวิทยาศาสตร์ คณิตศาสตร์ หรือเทคโนโลยี",
    country: "Thailand", level: HIGH_SCHOOL, fieldOfStudy: "Computer Science", fundingType: RESEARCH_GRANT,
    amount: "ทุนวิจัยตามโครงการ", deadline: "2027-07-31", applyUrl: "https://www.nstda.or.th/",
  },
  {
    title: "ทุนเรียนดีวิทยาศาสตร์แห่งประเทศไทย",
    provider: "กระทรวงการอุดมศึกษา วิทยาศาสตร์ วิจัยและนวัตกรรม (อว.)",
    description: "ทุนการศึกษาระดับปริญญาตรีสาขาวิทยาศาสตร์พื้นฐานในมหาวิทยาลัยไทย ต่อเนื่องถึงปริญญาโท-เอก",
    eligibility: "นักเรียนชั้นมัธยมศึกษาปีที่ 6 สายวิทย์-คณิต มีเกรดเฉลี่ยไม่ต่ำกว่า 3.00",
    country: "Thailand", level: BACHELOR, fieldOfStudy: "Natural Sciences", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ค่าครองชีพรายเดือน", deadline: "2026-10-31", applyUrl: "https://www.mhesi.go.th/",
  },
  {
    title: "ทุนกองทุนเงินให้กู้ยืมเพื่อการศึกษา (กยศ.)",
    provider: "กองทุนเงินให้กู้ยืมเพื่อการศึกษา",
    description: "เงินกู้ยืมเพื่อการศึกษาดอกเบี้ยต่ำ สำหรับนักเรียนนักศึกษาที่ขาดแคลนทุนทรัพย์ ครอบคลุมค่าเล่าเรียนและค่าครองชีพ",
    eligibility: "สัญชาติไทย รายได้ครอบครัวไม่เกิน 360,000 บาทต่อปี (ลักษณะที่ 1) และมีผลการเรียนตามเกณฑ์",
    country: "Thailand", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: TUITION_WAIVER,
    amount: "ค่าเล่าเรียนตามจริง + ค่าครองชีพ 3,000 บาท/เดือน", deadline: "2027-08-31", applyUrl: "https://www.studentloan.or.th/",
  },
  {
    title: "ทุนช้างเผือก จุฬาลงกรณ์มหาวิทยาลัย",
    provider: "จุฬาลงกรณ์มหาวิทยาลัย",
    description: "ทุนการศึกษาสำหรับนักเรียนเรียนดีแต่ขาดแคลนทุนทรัพย์ เข้าศึกษาระดับปริญญาตรีที่จุฬาฯ",
    eligibility: "นักเรียนชั้นมัธยมศึกษาปีที่ 6 ที่มีผลการเรียนดี มีความประพฤติดี และขาดแคลนทุนทรัพย์",
    country: "Thailand", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ค่าครองชีพ + ที่พัก", deadline: "2027-01-20", applyUrl: "https://www.chula.ac.th/",
  },
  {
    title: "ทุนโครงการ Thailand Graduate Institute of Science and Technology (TGIST)",
    provider: "สำนักงานพัฒนาวิทยาศาสตร์และเทคโนโลยีแห่งชาติ (สวทช.)",
    description: "ทุนสนับสนุนนักศึกษาปริญญาโท-เอกที่ทำวิทยานิพนธ์ร่วมกับนักวิจัย สวทช.",
    eligibility: "นักศึกษาระดับบัณฑิตศึกษาในมหาวิทยาลัยไทยที่มีหัวข้อวิจัยสอดคล้องกับ สวทช.",
    country: "Thailand", level: MASTER, fieldOfStudy: "Engineering & Technology", fundingType: RESEARCH_GRANT,
    amount: "ค่าเล่าเรียน + เงินรายเดือน", deadline: "2027-04-15", applyUrl: "https://www.nstda.or.th/",
  },
  {
    title: "ทุนเพื่อนักศึกษาแพทย์ชนบท (ข้อมูลตัวอย่าง)",
    provider: "เครือข่ายแพทย์ชนบท (ตัวอย่าง)",
    description: "ทุนตัวอย่างสำหรับนักศึกษาแพทย์จากพื้นที่ห่างไกล เพื่อกลับไปปฏิบัติงานในโรงพยาบาลชุมชน",
    eligibility: "นักศึกษาแพทย์ชั้นปีที่ 1-6 ภูมิลำเนาในพื้นที่ชนบท และยินดีกลับไปทำงานในภูมิลำเนา",
    country: "Thailand", level: BACHELOR, fieldOfStudy: "Medicine & Health", fundingType: PARTIAL,
    amount: "40,000 บาท/ปี", deadline: "2027-06-30", applyUrl: "https://example.org/medical-scholarship",
  },
  {
    title: "Knight-Hennessy Scholars",
    provider: "Stanford University",
    description: "ทุนบัณฑิตศึกษาเต็มจำนวนที่ Stanford สำหรับทุกหลักสูตร พร้อมโปรแกรมพัฒนาภาวะผู้นำ",
    eligibility: "จบปริญญาตรีไม่เกิน 7 ปี และสมัครเข้าหลักสูตรบัณฑิตศึกษาของ Stanford ควบคู่กัน",
    country: "United States", level: DOCTORAL, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ค่าครองชีพ + ค่าเดินทาง", deadline: "2027-10-08", applyUrl: "https://knight-hennessy.stanford.edu/",
  },
  {
    title: "Yenching Academy Scholarship",
    provider: "Peking University",
    description: "ทุนปริญญาโทสาขา China Studies แบบสหวิทยาการ 2 ปี ที่มหาวิทยาลัยปักกิ่ง",
    eligibility: "จบปริญญาตรี อายุไม่เกิน 28 ปี มีความสนใจในประเทศจีนและทักษะภาษาอังกฤษดี",
    country: "China", level: MASTER, fieldOfStudy: "Arts & Humanities", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ที่พัก + ค่าครองชีพ", deadline: "2026-12-05", applyUrl: "https://yenchingacademy.pku.edu.cn/",
  },
  {
    title: "Japan Foundation Japanese-Language Program",
    provider: "The Japan Foundation",
    description: "โครงการอบรมภาษาญี่ปุ่นระยะสั้นในญี่ปุ่นสำหรับครูสอนภาษาญี่ปุ่นและนักวิชาการ",
    eligibility: "ครูสอนภาษาญี่ปุ่นหรือผู้ที่ใช้ภาษาญี่ปุ่นในงานวิจัย มีพื้นฐานภาษาญี่ปุ่น",
    country: "Japan", level: SHORT_COURSE, fieldOfStudy: "Education", fundingType: FULL,
    amount: "ค่าเดินทาง + ที่พัก + ค่าอบรม", deadline: "2027-12-01", applyUrl: "https://www.jpf.go.jp/e/",
  },
  {
    title: "Young Southeast Asian Leaders Initiative (YSEALI) Academic Fellowship",
    provider: "U.S. Department of State",
    description: "โครงการแลกเปลี่ยนระยะสั้น 5 สัปดาห์ในมหาวิทยาลัยสหรัฐฯ หัวข้อสิ่งแวดล้อม ประชาสังคม และผู้ประกอบการ",
    eligibility: "อายุ 18-25 ปี เป็นนักศึกษาปริญญาตรีหรือเพิ่งจบ และมีทักษะภาษาอังกฤษดี",
    country: "United States", level: SHORT_COURSE, fieldOfStudy: "Social Sciences", fundingType: FULL,
    amount: "ค่าเดินทาง + ที่พัก + ค่าโครงการ", deadline: "2027-02-10", applyUrl: "https://asean.usmission.gov/yseali/",
  },
  {
    title: "AUN/SEED-Net Scholarship",
    provider: "ASEAN University Network / JICA",
    description: "ทุนปริญญาโท-เอกด้านวิศวกรรมในมหาวิทยาลัยเครือข่ายอาเซียนและญี่ปุ่น",
    eligibility: "อาจารย์หรือบุคลากรของมหาวิทยาลัยสมาชิก หรือผู้จบวิศวกรรมศาสตร์ที่มีผลการเรียนดี",
    country: "Thailand", level: MASTER, fieldOfStudy: "Engineering & Technology", fundingType: FULL,
    amount: "ค่าเล่าเรียน + เงินรายเดือน + ทุนวิจัย", deadline: "2027-05-15", applyUrl: "https://seed-net.org/",
  },
  {
    title: "University of Melbourne Graduate Research Scholarship",
    provider: "The University of Melbourne",
    description: "ทุนวิจัยระดับปริญญาโทวิจัยและปริญญาเอก ครอบคลุมค่าเล่าเรียนและค่าครองชีพ",
    eligibility: "ได้รับการตอบรับเข้าศึกษาหลักสูตรวิจัยของมหาวิทยาลัย และมีผลการเรียนดีเยี่ยม",
    country: "Australia", level: DOCTORAL, fieldOfStudy: "Medicine & Health", fundingType: FULL,
    amount: "ค่าเล่าเรียน + 37,000 AUD/ปี", deadline: "2027-10-31", applyUrl: "https://scholarships.unimelb.edu.au/",
  },
  {
    title: "Lester B. Pearson International Scholarship",
    provider: "University of Toronto",
    description: "ทุนปริญญาตรี 4 ปีเต็มจำนวนที่ University of Toronto สำหรับนักเรียนต่างชาติที่โดดเด่น",
    eligibility: "นักเรียนมัธยมปลายปีสุดท้ายที่ได้รับการเสนอชื่อจากโรงเรียน มีผลการเรียนและกิจกรรมโดดเด่น",
    country: "Canada", level: BACHELOR, fieldOfStudy: "Any Field", fundingType: FULL,
    amount: "ค่าเล่าเรียน + หนังสือ + ที่พัก 4 ปี", deadline: "2026-11-30", applyUrl: "https://future.utoronto.ca/pearson/",
  },
  {
    title: "Commonwealth Shared Scholarships (ตัวอย่างทุนสาขาสาธารณสุข)",
    provider: "Commonwealth Scholarship Commission",
    description: "ทุนปริญญาโทสำหรับผู้ที่ต้องการพัฒนาระบบสาธารณสุขในประเทศกำลังพัฒนา",
    eligibility: "พลเมืองของประเทศที่มีสิทธิ์ จบปริญญาตรีเกียรตินิยม และไม่สามารถศึกษาต่อได้หากไม่มีทุน",
    country: "United Kingdom", level: MASTER, fieldOfStudy: "Medicine & Health", fundingType: FULL,
    amount: "ค่าเล่าเรียน + ค่าครองชีพ + ตั๋วเครื่องบิน", deadline: "2027-12-15", applyUrl: "https://cscuk.fcdo.gov.uk/",
  },
];

const demoScholarships: SeedScholarship[] = [
  {
    title: "ทุนชุมชนสร้างครู บ้านดอยสูง (ข้อมูลตัวอย่าง)",
    provider: "กลุ่มอาสาพัฒนาการศึกษาชุมชน",
    description: "ทุนการศึกษาจากชุมชนสำหรับเยาวชนบนพื้นที่สูงที่ต้องการเรียนครุศาสตร์ แล้วกลับมาเป็นครูในหมู่บ้าน",
    eligibility: "เยาวชนที่มีภูมิลำเนาในพื้นที่สูง จบมัธยมศึกษาปีที่ 6 และตั้งใจกลับมาพัฒนาชุมชน",
    country: "Thailand", level: BACHELOR, fieldOfStudy: "Education", fundingType: PARTIAL,
    amount: "20,000 บาท/ปี", deadline: "2027-03-31", applyUrl: "https://example.org/community-teacher",
  },
  {
    title: "ทุนนักพัฒนาซอฟต์แวร์เพื่อสังคม (ข้อมูลตัวอย่าง)",
    provider: "ชมรมนักพัฒนาซอฟต์แวร์อาสา",
    description: "ทุนสนับสนุนค่าเล่าเรียนบางส่วนสำหรับนักศึกษาคอมพิวเตอร์ที่ทำโปรเจกต์ช่วยเหลือชุมชนหรือองค์กรไม่แสวงผลกำไร",
    eligibility: "นักศึกษาปริญญาตรีสาขาคอมพิวเตอร์หรือไอที ชั้นปีที่ 2 ขึ้นไป มีผลงานโปรเจกต์เพื่อสังคม",
    country: "Thailand", level: BACHELOR, fieldOfStudy: "Computer Science", fundingType: PARTIAL,
    amount: "15,000 บาท/ภาคการศึกษา", deadline: "2027-05-15", applyUrl: "https://example.org/dev-for-good",
  },
  {
    title: "ทุนค่ายฤดูร้อนภาษาอังกฤษ (ข้อมูลตัวอย่าง)",
    provider: "เครือข่ายครูอาสาภาษาอังกฤษ",
    description: "ค่ายภาษาอังกฤษระยะสั้น 2 สัปดาห์สำหรับนักเรียนมัธยมในต่างจังหวัด ฟรีค่าที่พักและอาหาร",
    eligibility: "นักเรียนมัธยมศึกษาตอนปลาย ในโรงเรียนขนาดเล็กหรือพื้นที่ห่างไกล",
    country: "Thailand", level: SHORT_COURSE, fieldOfStudy: "Education", fundingType: FULL,
    amount: "ค่าที่พัก อาหาร และค่าเดินทาง", deadline: "2027-04-01", applyUrl: "https://example.org/english-camp",
  },
  {
    title: "ทุนวิจัยเกษตรอินทรีย์เพื่อชุมชน (ข้อมูลตัวอย่าง)",
    provider: "มูลนิธิเกษตรยั่งยืน (ตัวอย่าง)",
    description: "ทุนวิจัยสำหรับนักศึกษาปริญญาโทที่ทำวิทยานิพนธ์เกี่ยวกับเกษตรอินทรีย์และการเพิ่มรายได้ให้เกษตรกรรายย่อย",
    eligibility: "นักศึกษาปริญญาโทสาขาเกษตรศาสตร์หรือสิ่งแวดล้อม มีพื้นที่วิจัยร่วมกับชุมชนจริง",
    country: "Thailand", level: MASTER, fieldOfStudy: "Agriculture & Environment", fundingType: RESEARCH_GRANT,
    amount: "50,000 บาท", deadline: "2027-07-15", applyUrl: "https://example.org/organic-research",
  },
];

async function main(): Promise<void> {
  console.log("🌱 Seeding Scholarship Hub...");

  // ลบข้อมูลเก่า (ลบลูกก่อนแม่)
  await prisma.scholarship.deleteMany();
  await prisma.user.deleteMany();

  const [admin, demo] = await Promise.all(
    users.map(async (user) =>
      prisma.user.create({
        data: {
          username: user.username,
          email: user.email,
          passwordHash: await bcrypt.hash(user.password, 10),
        },
      }),
    ),
  );
  if (!admin || !demo) {
    throw new Error("สร้างผู้ใช้ตัวอย่างไม่สำเร็จ");
  }

  const toRow = (item: SeedScholarship, authorId: number): Prisma.ScholarshipCreateManyInput => ({
    ...item,
    deadline: new Date(`${item.deadline}T23:59:59+07:00`),
    authorId,
  });

  const result = await prisma.scholarship.createMany({
    data: [
      ...adminScholarships.map((item) => toRow(item, admin.id)),
      ...demoScholarships.map((item) => toRow(item, demo.id)),
    ],
  });

  console.log(`✅ Created ${users.length} users and ${result.count} scholarships`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
