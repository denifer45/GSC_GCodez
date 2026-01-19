const API_URLS = {
  // Auth urls
  LOGIN: "auth/signin",
  VERIFY_OTP: "auth/verify-otp",
  FORCE_LOGIN: "auth/force-login",
  LOGOUT: "auth/logout",
  REGISTER: "auth/signup",

  // Courses urls
  GET_ALL_COURSES: "course",
  GET_ALL_ADMIN_COURSES: "course/all-course",
  GET_ALL_TRAINER_COURSES: (id) => `course/get-my-course/${id}`,

  CREATE_COURSE: "course",
  GET_ENROLLED_COURSES: (id) => `course/enrolled-courses/${id}`,
  ENROLL_COURSE: (id) => `course/enroll/${id}`,
  ENROLL_COURSE_VERIFY_PAYMENT: "course/enroll/verify-payment",
  GET_AVAILABLE_SLOTS: (courseId) => `course/${courseId}/available-slots`,
  CLONE_COURSE: (id) => `course/clone/${id}`,

  // Memberships urls
  GET_ALL_MEMBERSHIPS: "membership",
  CREATE_MEMBERSHIP: "membership",
  GET_USER_MEMBERSHIPS: (userId) => `membership/user/${userId}`,
  SUBSCRIBE_MEMBERSHIP: (membershipId) => `membership/${membershipId}/subscribe`,
  VERIFY_MEMBERSHIP_PAYMENT: "membership/verify-payment",

  // Room
  LIVE_KIT_TOKEN: "live/token",

  // Students
  GET_ALL_STUDENTS: "user/student",
  GET_ALL_STUDENTBYID: (id) => `user/${id}`,
  CREATE_STUDENT: "user/student",
  UPDATE_STUDENT: (id) => `user/${id}`,
  DELETE_STUDENT: (id) => `user/${id}`,

  // Trainers
  GET_ALL_TRAINERS: "user/trainer",
  GET_ALL_TRAINERBYID: (id) => `user/${id}`,
  CREATE_TRAINER: "user/trainer",
  UPDATE_TRAINER: (id) => `user/${id}`,
  DELETE_TRAINER: (id) => `user/${id}`,

  // Admin
  GET_ALL_ADMINS: "user/admin",
  GET_ALL_ADMINBYID: (id) => `user/${id}`,
  CREATE_ADMIN: "user/admin",
  UPDATE_ADMIN: (id) => `user/${id}`,
  DELETE_ADMIN: (id) => `user/${id}`,

  // Resource
  GET_ALL_RESOURCE: "resource",
  GET_ALL_RESOURCEBYID: (id) => `resource/${id}`,
  CREATE_RESOURCE: "resource",
  UPDATE_RESOURCE: (id) => `resource/${id}`,
  DELETE_RESOURCE: (id) => `resource/${id}`,


  // Payment 
  GET_ALL_PAYMENTS: "payment",

  // Contact Us
  SUBMIT_CONTACT_FORM: "contact",
  UPDATE_CONTACT_STATUS: (id) => `contact/${id}`,
  GET_ALL_CONTACT_MESSAGES: "contact/",
  DELETE_CONTACT_MESSAGE: (id) => `contact/${id}`,

  //kyc
  GET_ALL_KYC: "kyc",
  GET_USER_KYC: (id) => `kyc/${id}`,
  UPLOAD_KYC: "kyc",
  UPDATE_STATUS_KYC: (id) => `kyc/update-status/${id}`,
  DELETE_KYC: (id) => `kyc/${id}`,


  //media 
  UPLOAD_MEDIA: "media/upload",

};

export default API_URLS;
