% ============================================================
%  STUDENT 1 - Mohamed
%  Year 3 student. Completed all Year 1 + Year 2 courses.
%  Interested in AI and programming. Prefers medium difficulty.
% ============================================================

% Year 1
:- assertz(completed(mohamed, math1)).
:- assertz(completed(mohamed, math2)).
:- assertz(completed(mohamed, phys1)).
:- assertz(completed(mohamed, phys2)).
:- assertz(completed(mohamed, cse111)).

% Year 2 Fall
:- assertz(completed(mohamed, empx12)).
:- assertz(completed(mohamed, cse211)).
:- assertz(completed(mohamed, cse212)).
:- assertz(completed(mohamed, cse221)).
:- assertz(completed(mohamed, cse231)).
:- assertz(completed(mohamed, eep215)).

% Year 2 Spring
:- assertz(completed(mohamed, empx14)).
:- assertz(completed(mohamed, csex22)).
:- assertz(completed(mohamed, cse271)).
:- assertz(completed(mohamed, cse232)).
:- assertz(completed(mohamed, eec231)).
:- assertz(completed(mohamed, cse281)).

:- assertz(prefers_difficulty(mohamed, medium)).
:- assertz(interested_in(mohamed, ai)).
:- assertz(interested_in(mohamed, programming)).
:- assertz(student_year(mohamed, 3)).


% ============================================================
%  STUDENT 2 - ali
%  Year 4 student. Completed all Year 1-3 courses.
%  Interested in systems and networks. Prefers hard.
% ============================================================

% Year 1 & 2
:- assertz(completed(ali, math1)).
:- assertz(completed(ali, math2)).
:- assertz(completed(ali, cse111)).
:- assertz(completed(ali, empx12)).
:- assertz(completed(ali, empx14)).
:- assertz(completed(ali, cse211)).
:- assertz(completed(ali, cse212)).
:- assertz(completed(ali, cse221)).
:- assertz(completed(ali, cse231)).
:- assertz(completed(ali, eep215)).
:- assertz(completed(ali, csex22)).
:- assertz(completed(ali, cse232)).
:- assertz(completed(ali, eec231)).

% Year 3
:- assertz(completed(ali, cse311)).
:- assertz(completed(ali, cse321)).
:- assertz(completed(ali, cse322)).
:- assertz(completed(ali, cse331)).
:- assertz(completed(ali, cse341)).
:- assertz(completed(ali, cse351)).
:- assertz(completed(ali, cse323)).
:- assertz(completed(ali, cse324)).
:- assertz(completed(ali, cse332)).
:- assertz(completed(ali, cse361)).

:- assertz(prefers_difficulty(ali, hard)).
:- assertz(interested_in(ali, systems)).
:- assertz(interested_in(ali, networks)).
:- assertz(student_year(ali, 4)).


% -- Rule-level checks for Mohamed --
% ?- prerequisites_met(mohamed, cse351).
% ?- difficulty_matches(mohamed, cse351).
% ?- interest_matches(mohamed, cse351).
% ?- year_appropriate(mohamed, cse351).

% -- Main recommendations --
% ?- recommend(mohamed, Course).
% ?- all_recommendations(mohamed, Courses).

% ?- recommend(ali, Course).
% ?- all_recommendations(ali, Courses).

% -- Enriched: code + name + year + semester --
% ?- recommend(mohamed, ID), course_info(ID, Code, Name, Year, Sem, Hrs, Diff).
