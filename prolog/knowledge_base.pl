:- dynamic completed/2.
:- dynamic prefers_difficulty/2.
:- dynamic interested_in/2.

%  course(ID, Code, FullName, Year, Semester, CreditHrs, Difficulty, Topic)
%
%  ID         : short Prolog atom used in rules/queries
%  Code       : official course code string (e.g. 'CSE 322')
%  Year       : 1 | 2 | 3 | 4
%  Semester   : fall | spring
%  CreditHrs  : integer
%  Difficulty : easy (Year 1-2) | medium (Year 3) | hard (Year 4)
%  Topic      : math | programming | hardware | systems | networks
%               | ai | data | control | software_eng | general

%  YEAR 1 
course(math1,   'EMP 111', 'Mathematics-1',                                        1, fall,   3, easy, math).
course(math2,   'EMP 112', 'Mathematics-2',                                        1, spring, 3, easy, math).
course(phys1,   'EMP 131', 'Physics-1',                                            1, fall,   3, easy, general).
course(phys2,   'EMP 132', 'Physics-2',                                            1, spring, 3, easy, general).
course(cse111,  'CSE 111', 'Computers and Programming',                            1, fall,   2, easy, programming).

%  YEAR 2 
course(empx12,  'EMP x12', 'Linear Algebra',                                      2, fall,   3, easy, math).
course(cse211,  'CSE 211', 'Discrete Structures',                                  2, fall,   3, easy, math).
course(cse212,  'CSE 212', 'Probability and Statistics for Computer Engineers',    2, fall,   3, easy, math).
course(cse221,  'CSE 221', 'Programming I',                                        2, fall,   3, easy, programming).
course(cse231,  'CSE 231', 'Digital Logic Design',                                 2, fall,   3, easy, hardware).
course(eep215,  'EEP 215', 'Fundamentals of Electrical Engineering',               2, fall,   3, easy, hardware).
course(empx14,  'EMP x14', 'Differential Equations',                              2, spring, 3, easy, math).
course(csex22,  'CSE x22', 'Data Structures',                                      2, spring, 3, easy, programming).
course(cse271,  'CSE 271', 'Signals and Information Theory',                       2, spring, 3, easy, hardware).
course(cse232,  'CSE 232', 'Digital Systems Design',                               2, spring, 3, easy, hardware).
course(eec231,  'EEC 231', 'Electronic Circuits and Devices',                      2, spring, 3, easy, hardware).
course(cse281,  'CSE 281', 'Computer and Society',                                 2, spring, 1, easy, general).

%  YEAR 3 
course(cse311,  'CSE 311', 'Numerical and Optimization Methods',                   3, fall,   3, medium, math).
course(cse321,  'CSE 321', 'Programming II',                                       3, fall,   3, medium, programming).
course(cse322,  'CSE 322', 'Data Structures and Algorithms',                       3, fall,   3, medium, programming).
course(cse331,  'CSE 331', 'Computer Organization',                                3, fall,   3, medium, hardware).
course(cse351,  'CSE 351', 'Introduction to Artificial Intelligence',              3, fall,   3, medium, ai).
course(cse341,  'CSE 341', 'Fundamentals of Control Systems',                      3, fall,   3, medium, control).
course(cse381,  'CSE 381', 'Human Computer Interaction',                           3, fall,   1, medium, general).
course(cse323,  'CSE 323', 'Programming Languages Paradigms',                      3, spring, 3, medium, programming).
course(cse324,  'CSE 324', 'Design and Analysis of Algorithms',                    3, spring, 3, medium, programming).
course(cse332,  'CSE 332', 'Computer Architecture',                                3, spring, 3, medium, hardware).
course(cse361,  'CSE 361', 'Operating Systems',                                    3, spring, 3, medium, systems).

%  YEAR 4 
course(cse421,  'CSE 421', 'Software Engineering',                                4, fall,   3, hard, software_eng).
course(cse431,  'CSE 431', 'Computer Networks',                                    4, fall,   3, hard, networks).
course(cse471,  'CSE 471', 'Database Systems',                                     4, fall,   3, hard, data).
course(cse401,  'CSE 401', 'Graduation Project I',                                 4, fall,   2, hard, general).
course(cse461,  'CSE 461', 'Distributed Systems',                                 4, spring, 3, hard, systems).
course(cse462,  'CSE 462', 'Security of Computer Systems',                         4, spring, 3, hard, systems).
course(cse441,  'CSE 441', 'Embedded Systems and IoT',                             4, spring, 3, hard, control).
course(cse402,  'CSE 402', 'Graduation Project II',                                4, spring, 2, hard, general).

% NOTE: electives are represented as courses with Year=5, semester=spring. 
% --> should I leave semester empty instead, since some electives are offered in fall?
% --> we don't need to display semester for electives. 
% Elective 
course(csex13,  'CSE x13', 'Theory of Computing',                                  5, spring, 3, hard, programming).
course(csex14,  'CSE x14', 'Performance Evaluation of Computer Systems',           5, spring, 3, hard, systems).
course(csex15,  'CSE x15', 'Non-Linear and Combinatorial Optimization',            5, spring, 3, hard, math).
course(csex23,  'CSE x23', 'Introduction to Compilers',                            5, spring, 3, hard, programming).
course(csex24,  'CSE x24', 'Computer Graphics',                                    5, spring, 3, hard, software_eng).
course(csex25,  'CSE x25', 'Selected Topics in Software Engineering',              5, spring, 3, hard, software_eng).
course(csex33,  'CSE x33', 'Topics in Computer Networks',                          5, spring, 3, hard, networks).
course(csex42,  'CSE x42', 'Digital and Modern Control Systems',                   5, spring, 3, hard, control).
course(csex43,  'CSE x43', 'Safety and Distributed Control Systems',               5, spring, 3, hard, control).
course(csex44,  'CSE x44', 'Real Time Systems and Robotics',                       5, spring, 3, hard, control).
course(csex52,  'CSE x52', 'Introduction to Machine Learning',                     5, spring, 3, hard, ai).
course(csex53,  'CSE x53', 'Computer Vision',                                      5, spring, 3, hard, ai).
course(csex54,  'CSE x54', 'Deep Learning',                                        5, spring, 3, hard, ai).
course(csex55,  'CSE x55', 'Natural Language Processing',                          5, spring, 3, hard, ai).
course(csex56,  'CSE x56', 'Visual Recognition',                                   5, spring, 3, hard, ai).
course(csex57,  'CSE x57', 'Reinforcement Learning',                               5, spring, 3, hard, ai).
course(csex58,  'CSE x58', 'Selected Topics in AI and Machine Learning',           5, spring, 3, hard, ai).
course(csex63,  'CSE x63', 'Parallel and Distributed Computing',                   5, spring, 3, hard, systems).
course(csex64,  'CSE x64', 'Blockchains, Cryptocurrencies, and Smart Contracts',   5, spring, 3, hard, systems).
course(csex65,  'CSE x65', 'Mobile Computing',                                     5, spring, 3, hard, networks).
course(csex66,  'CSE x66', 'Selected Topics in Computer Systems Engineering',      5, spring, 3, hard, systems).
course(csex72,  'CSE x72', 'Data Mining',                                          5, spring, 3, hard, data).
course(csex73,  'CSE x73', 'Big Data Analytics',                                   5, spring, 3, hard, data).
course(csex74,  'CSE x74', 'Bioinformatics',                                       5, spring, 3, hard, data).
course(csex75,  'CSE x75', 'Design of Data-Intensive Applications',                5, spring, 3, hard, data).

% prerequisite(CourseID, RequiredCourseID)
% Year 2
prerequisite(cse221,  cse111).
prerequisite(csex22,  cse221).
prerequisite(cse232,  cse231).
prerequisite(cse271,  empx12).
prerequisite(cse271,  cse212).
prerequisite(eec231,  eep215).

% Year 3 
prerequisite(cse311,  empx12).
prerequisite(cse311,  empx14).
prerequisite(cse321,  cse221).
prerequisite(cse322,  cse212).
prerequisite(cse322,  csex22).
prerequisite(cse331,  cse232).
prerequisite(cse341,  empx12).
prerequisite(cse351,  cse212).
prerequisite(cse323,  cse221).
prerequisite(cse324,  cse322).
prerequisite(cse332,  cse331).
prerequisite(cse361,  cse322).
prerequisite(cse361,  cse331).

% Year 4 
prerequisite(cse421,  cse323).
prerequisite(cse431,  cse331).
prerequisite(cse471,  cse361).
prerequisite(cse441,  cse341).
prerequisite(cse441,  cse361).
prerequisite(cse461,  cse431).
prerequisite(cse461,  cse471).
prerequisite(cse462,  cse211).
prerequisite(cse462,  cse361).
prerequisite(cse462,  cse431).
prerequisite(cse402,  cse401).

% Electives
prerequisite(csex13,  cse324).
prerequisite(csex14,  cse212).
prerequisite(csex15,  cse311).
prerequisite(csex15,  cse324).
prerequisite(csex23,  cse323).
prerequisite(csex24,  empx12).
prerequisite(csex24,  cse324).
prerequisite(csex25,  cse421).
prerequisite(csex33,  cse431).
prerequisite(csex42,  cse341).
prerequisite(csex43,  cse212).
prerequisite(csex43,  cse341).
prerequisite(csex44,  cse441).
prerequisite(csex44,  cse461).
prerequisite(csex52,  empx12).
prerequisite(csex52,  cse212).
prerequisite(csex53,  empx12).
prerequisite(csex54,  csex52).
prerequisite(csex55,  cse351).
prerequisite(csex55,  csex52).
prerequisite(csex56,  csex53).
prerequisite(csex57,  cse351).
prerequisite(csex58,  cse351).
prerequisite(csex58,  csex52).
prerequisite(csex63,  cse331).
prerequisite(csex63,  cse324).
prerequisite(csex64,  cse431).
prerequisite(csex65,  cse431).
prerequisite(csex66,  cse361).
prerequisite(csex72,  cse212).
prerequisite(csex72,  cse471).
prerequisite(csex73,  cse471).
prerequisite(csex74,  cse212).
prerequisite(csex75,  cse471).

%  topic_name(TopicID, DisplayName)
topic_name(math,         'Mathematics & Theory').
topic_name(programming,  'Programming & Algorithms').
topic_name(hardware,     'Hardware & Digital Systems').
topic_name(systems,      'Systems & Operating Systems').
topic_name(networks,     'Computer Networks').
topic_name(ai,           'AI & Machine Learning').
topic_name(data,         'Data & Databases').
topic_name(control,      'Control & Embedded Systems').
topic_name(software_eng, 'Software Engineering').
topic_name(general,      'General / University Requirement').