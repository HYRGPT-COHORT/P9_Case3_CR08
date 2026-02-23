export default class User {
    constructor(user_Id, name, email, password, role, profile) {
        this.user_Id = user_Id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role; // e.g., 'admin', 'customer'
        this.profile = profile;
    }
}