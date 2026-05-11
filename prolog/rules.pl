:- consult('knowledge_base.pl').
%  Dynamic facts asserted at runtime:
%    completed(Student, CourseID)
%    prefers_difficulty(Student, Difficulty)  % easy | medium | hard
%    interested_in(Student, TopicID)
% ============================================================
%  Recommends a course when ALL of:
%   (1) The course exists
%   (2) Student has NOT already completed it
%   (3) All prerequisites are satisfied
%   (4) Difficulty matches 
%   (5) Topic matches
% ============================================================

%  there is no prerequisite that is not completed
prerequisites_met(Student, Course) :-
    \+ (
        prerequisite(Course, Pre),
        \+ completed(Student, Pre)
    ).

%  Succeeds when the course difficulty equals the student's stated preference.
difficulty_matches(Student, Course) :-
    course(Course, _, _, _, _, _, Difficulty, _),  
    prefers_difficulty(Student, Difficulty).

%  Succeeds when the course topic matches one of the student's registered interests.
interest_matches(Student, Course) :-
    course(Course, _, _, _, _, _, _, Topic),
    interested_in(Student, Topic).

recommend(Student, CourseID) :-
    course(CourseID, _, _, _, _, _, _, _),  % we have a course with this ID
    \+ completed(Student, CourseID),        % student has not already completed it
    prerequisites_met(Student, CourseID),   % all prerequisites are satisfied
    difficulty_matches(Student, CourseID),  % difficulty matches
    interest_matches(Student, CourseID).    % topic matches

course_info(ID, Code, Name, Year, Semester, Credits, Difficulty) :-
    course(ID, Code, Name, Year, Semester, Credits, Difficulty, _).

% findall((Var1, Var2), Goal, List)
all_recommendations(Student, CourseIds) :-
    findall(ID, recommend(Student, ID),  CourseIds).

topic_match(Student, CourseID):-
     course(CourseID, _, _, _, _, _, _, _),
    \+ completed(Student, CourseID),        
    prerequisites_met(Student, CourseID), 
    interest_matches(Student, CourseID).

topic_recommendations(Student, CourseIds) :-
    findall(ID, topic_match(Student, ID), CourseIds).


can_unlock(Student, CourseIds) :-
    findall(ID,
            (course(ID, _, _, _, _, _, _, _),
             \+ completed(Student, ID),
             prerequisites_met(Student, ID)),
            CourseIds).