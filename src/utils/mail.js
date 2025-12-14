import Mailgen from "mailgen";
import nodemailer from "nodemailer"

const sendEmail=async(options)=>{
    const mailGenerator=new Mailgen(
        {
            theme:"default",
            product:{
                name:"Task Manager",
                link:"https://taskmanagerlink.com"
            }
        }
    )


    const emailTextual=mailGenerator.generatePlaintext(options.mailgenContent)
    const emailHtml=mailGenerator.generate(options.mailgenContent)

    const transporter=  nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        auth:{
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS
    }})

    const mail={
        from:"mail.taskmanager@exmaple.com",
        to:options.email,
        subject:options.subject,
        text:emailTextual,
        html:emailHtml
    }

    try{
        await transporter.sendMail(mail)
    }
    catch(error){
        console.error("Email Service failed silently. Make sure you have provided the correct MAILTRAP credentialas in the .env file")
        console.error("Error",error)
    }

}

const emailVerficationContent=(username,verificationurl)=>{
    return{
        body:{
            name:username,
            intro:"Welcome to our App! we're excited to have you on board ",
            action:{
                instructions:"To verify your email, please click on following button",
                button:{
                    color:"#22BC66",
                    text:"Verify Your email",
                    link:verificationurl
                }
            },
            outro:"Need Help, or have questions? Just reply to this email, we'd love to help"
        },
    }
}
const forgotPasswordEmailContent=(username,passwordResetUrl)=>{
    return{
        body:{
            name:username,
            intro:"We got a request to reset the password of your account",
            action:{
                instructions:"To reset your password, please click on following button or link",
                button:{
                    color:"#22BC66",
                    text:"Reset Passowrd",
                    link: passwordResetUrl
                }
            },
            outro:"Need Help, or have questions? Just reply to this email, we'd love to help"
        },
    }
}

export { emailVerficationContent, forgotPasswordEmailContent, sendEmail }