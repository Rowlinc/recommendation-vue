export interface Result<T> {
    code: number
    message: string
    data: T
}

export interface Token {
    uid?: string
    role?: string
}

export interface Progress {
    percentage: number
    rate: number
    total: number
    loaded: number
    title: string
}

export interface User {
    id?: string
    account?: string
    name?: string
    role?: string
    course?: number
    phone?: string
    stuMajorId?: string
    teaAdmCollegeId?: string
    broadId?: string
    broadIds?: []
}

export interface UserLoginDTO {
    account?: string
    password?: string
}

export interface InsertStudentDTO {
    account?: string
    password?: string
    name?: string
    course?: number
    phone?: string
    // id是64位雪花id超过number极限53需要用string
    stuMajorId?: string
}

export interface CollegeForShowDTO {
    id?: string
    name?: string
}

export interface MajorForShowDTO {
    id?: string
    name?: string
    broadId?: string
}

export interface CollegeAndMajors {
    college?: CollegeForShowDTO
    majors?: MajorForShowDTO[]
}

export interface CollegeAndAdmin {
    college?: CollegeForShowDTO
    collegeAdmins?: User[]
}

export interface InsertCollegeAdminDTO {
    account?: string
    password?: string
    name?: string
    phone?: string
    teaAdmCollegeId?: string
}

export interface InsertCollegeDTO {
    name?: string
}

export interface ApplyForShowDTO {
    id?: string
    userId?: string
    nodeId?: string
    rootNodeId?: string
    name?: string
    course?: number
    status?: string
    rejectReason?: string
}

export interface RootNodeDTO {
    rootNodeId?: string
    rootNodeName?: string
    apply?: ApplyForShowDTO[]
}

export interface TreeNode {
    id?: string
    name?: string
    //最大分数
    maxCourse?: number
    //最大项数
    maxCount?: number
    broadId?: string
    parentId?: string
    description?: string
    children?: TreeNode[]
}

export interface InsertBroadDTO {
    name?: string
    collegeId?: string
}

export interface InsertMajorDTO {
    name?: string
    broadId?: string
}

export interface InsertTeacherDTO {
    account?: string
    name?: string
    phone?: string
    teaAdmCollegeId?: string
    broadId?: string
}

export interface ChangeBroadDTO {
    id?: string
    name?: string
}

export interface ChangeMajorDTO {
    id?: string
    name?: string
}

export interface BroadForShowDTO {
    id?: string
    name?: string
    collegeId?: string
}

export interface BroadAndMajors {
    broad?: BroadForShowDTO
    majors?: MajorForShowDTO[]
}

export interface TeacherDTO {
    id?: string
    role?: string
    account?: string
    name?: string
    phone?: string
    teaAdmCollegeId?: string
    broadIds?: string[]
    broadNames?: string[]
}

export interface BroadAndRulesAndNodes {
    broad?: BroadForShowDTO
    rules?: RuleForShowDTO[]
    nodes?: TreeNode[]
}

export interface BroadAndTeachers {
    broad?: BroadForShowDTO
    teachers: TeacherDTO[]
}

export interface DeleteTeacherInBroadDTO {
    teacherId?: string
    broadId?: string
}

export interface ChangeTeacherDTO {
    id?: string
    name?: string
    account?: string
    phone?: string
}

export interface TeacherForShowDTO {
    id?: string
    role?: string
    account?: string
    name?: string
    phone?: string
    teaAdmCollegeId?: string
    broadIds?: string[]
}

export interface TeacherForShowAndBroadsDTO {
    teacher?: TeacherForShowDTO
    broadNames?: string[]
}

export interface HistoryForShowDTO {
    teacherName?: string
    course?: number
    suggestion?: string
    scoreTime?: string
}

export interface DocForShowDTO {
    id?: string
    applyId?: string
    name?: string
    path?: string
}

export interface ApplyAndDocs {
    apply?: ApplyForShowDTO
    docs?: DocForShowDTO[]
}

export interface StudentForShowDTO {
    id?: string
    account?: string
    name?: string
    role?: string
    course?: number
    phone?: string
    stuMajorId?: string
    broadId?: string
    applyAndDocs?: ApplyAndDocs[]
}

export interface BroadAndStudents {
    broad?: BroadForShowDTO
    students?: StudentForShowDTO[]
}

export interface BroadAndStudentsAndTeacherDTO {
    broadAndStudents?: BroadAndStudents
    teacher?: TeacherForShowDTO
}

export interface RuleForShowDTO {
    id?: string
    name?: string
    proportion?: number
    broadId?: string
    description?: string
}

export interface BroadMessage {
    rule?: RuleForShowDTO[]
    node?: TreeNode[]
}

export interface UserBasicMessageDTO {
    account?: string
    name?: string
    role?: string
    teaAdmCollegeId?: string
}

export interface InsertNodeDTO {
    name?: string
    maxCourse?: number
    maxCount?: number
    parentId?: string
    broadId?: string
    description?: string
}

export interface InsertRuleDTO {
    name?: string
    proportion?: number
    broadId?: string
    description?: string
}

export interface ApplyScoreDTO {
    applyId?: string
    course?: number
    suggestion?: string
}

export interface StudentResp {
    id?: string
    account?: string
    name?: string
    course?: number
    score?: number
    ranking?: number
    comment?: string
    phone?: string
    verified?: number
}

export interface NodeForShowDTO {
    id?: string
    name?: string
    maxCourse?: number
    maxCount?: number
    broadId?: string
    description?: string
}

export interface VerifiedReq {
    id?: string
    score?: number
    comment?: string
}
