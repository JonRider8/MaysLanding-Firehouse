// Email formatting functions for hall rental

function generateConfirmationCode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 16; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return code;
}

// === Email Formatting For Coordinator ===
function formatEmailContent(formData, confirmationCode) {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">Hall Rental Request</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Reliance Hall</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Contact Information</h2>
                <div style="background-color: #FFF9E6; padding: 15px; border-radius: 5px; border: 2px solid #F49F0A; margin-bottom: 20px;">
                    <h3 style="color: #A63D40; margin-top: 0; font-size: 18px;">Confirmation Code</h3>
                    <p style="font-family: 'Courier New', monospace; font-size: 24px; font-weight: bold; color: #A63D40; margin: 10px 0; letter-spacing: 2px; text-align: center;">${confirmationCode}</p>
                </div>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold; width: 30%;">Name:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${(formData.firstName || '') + ' ' + (formData.lastName || '') || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Phone:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.phone || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Email:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.email || 'Not provided'}</td>
                    </tr>
                </table>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px; margin-top: 30px;">Rental Details</h2>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold; width: 30%;">Requested Date:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formatDate(formData.date) || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Start Time:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formatTime(formData.startTime) || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">End Time:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formatTime(formData.endTime) || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Rental Duration:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${calculateDuration(formData.startTime, formData.endTime) || 'Not provided'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Tables & Chairs Needed:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.TableChairs === 'yes' ? 'Yes' : 'No'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Kitchen Usage:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.Kitchen === 'yes' ? 'Yes' : 'No'}</td>
                    </tr>
                </table>
                
                ${formData.comments ? `
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px; margin-top: 30px;">Additional Comments</h2>
                <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #F49F0A;">
                    ${formData.comments.replace(/\n/g, '<br>')}
                </div>
                ` : ''}
                
                <div style="margin-top: 30px; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">Next Steps:</h3>
                    <p style="margin: 0;">Please review this request and contact the customer to confirm availability and arrange payment details.</p>
                    <p style="margin: 10px 0 0 0; font-weight: bold;">Response Time Goal: Within 12 hours</p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>This email was generated automatically from the Hall Rental form on MaysLandingFire.org</p>
            </div>
        </div>
    `;
}

// === Email Formatting For Requester ===
function formatConfirmationEmail(formData) {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">Thank You!</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Reliance Hall</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <p>Dear ${formData.firstName || 'Valued Customer'},</p>
                
                <p>Thank you for your interest in renting Reliance Hall! We have received your rental request and will review it shortly.</p>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Your Request Summary:</h2>
                <ul style="list-style-type: none; padding: 0;">
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Requested Date:</strong> ${formatDate(formData.date)}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Start Time:</strong> ${formatTime(formData.startTime)}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>End Time:</strong> ${formatTime(formData.endTime)}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Duration:</strong> ${calculateDuration(formData.startTime, formData.endTime)}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Tables & Chairs:</strong> ${formData.TableChairs === 'yes' ? 'Yes' : 'No'}</li>
                    <li style="padding: 5px 0; border-bottom: 1px solid #eee;"><strong>Kitchen Usage:</strong> ${formData.Kitchen === 'yes' ? 'Yes' : 'No'}</li>
                </ul>
                
                <div style="margin-top: 30px; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">What's Next?</h3>
                    <p style="margin: 0 0 10px 0;">• We will contact you within 48 hours to confirm availability</p>
                    <p style="margin: 0 0 10px 0;">• If available, we'll schedule a time to discuss details and arrange payment</p>
                    <p style="margin: 0 0 10px 0;">• A $200 refundable security deposit is required</p>
                </div>
                
                <div style="margin-top: 20px; text-align: center;">
                    <p><strong>Questions? Contact us:</strong></p>
                    <p>📧 <a href="mailto:Hall@MaysLandingFire.org">Hall@MaysLandingFire.org</a></p>
                    <p>📞 <a href="tel:640-201-8733">640-201-8733</a></p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>Mays Landing Fire Company - Serving our community since 1894</p>
            </div>
        </div>
    `;
}

function formatDate(dateString) {
    if (!dateString) return 'Not provided';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function formatTime(timeString) {
    if (!timeString) return 'Not provided';
    
    // Convert 24-hour time to 12-hour format
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    
    return `${displayHour}:${minutes} ${ampm}`;
}

function calculateDuration(startTime, endTime) {
    if (!startTime || !endTime) return 'Not provided';
    
    // Convert times to minutes
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = timeToMinutes(endTime);
    
    // Calculate duration in minutes
    const durationMinutes = endMinutes - startMinutes;
    
    // Convert to hours and minutes
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    
    if (hours === 0) {
        return `${minutes} minutes`;
    } else if (minutes === 0) {
        return `${hours} hour${hours > 1 ? 's' : ''}`;
    } else {
        return `${hours} hour${hours > 1 ? 's' : ''} and ${minutes} minutes`;
    }
}

function timeToMinutes(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
}


// === Email Formatting For Requester Cancellation ===
function formatCancellationCustomerEmail(firstName, lastName, reservations, reason) {
    const reservationsList = reservations.map(res => {
        const date = formatDate(res.reservation_date);
        const startTime = formatTime(res.begin_time);
        const endTime = formatTime(res.end_time);
        return `<li style="padding: 10px 0; border-bottom: 1px solid #eee;">
            <strong>${date}</strong><br>
            <small>Time: ${startTime} - ${endTime}</small>
        </li>`;
    }).join('');
    
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">Cancellation Request Received</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Reliance Hall</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <p>Dear ${firstName},</p>
                
                <p>We have received your cancellation request for the following reservation${reservations.length > 1 ? 's' : ''}:</p>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Cancelled Reservation${reservations.length > 1 ? 's' : ''}:</h2>
                <ul style="list-style-type: none; padding: 0;">
                    ${reservationsList}
                </ul>
                
                ${reason ? `
                <h3 style="color: #A63D40; margin-top: 20px;">Reason for Cancellation:</h3>
                <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #F49F0A;">
                    ${reason.replace(/\n/g, '<br>')}
                </div>
                ` : ''}
                
                <div style="margin-top: 30px; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">What's Next?</h3>
                    <p style="margin: 0 0 10px 0;">• We will process your cancellation request within 48 hours</p>
                    <p style="margin: 0 0 10px 0;">• If a deposit was paid, refund processing will begin after confirmation</p>
                    <p style="margin: 0 0 10px 0;">• A member of the Mays Landing Fire Company may contact you if any further information is needed</p>
                </div>
                
                <div style="margin-top: 20px; text-align: center;">
                    <p><strong>Questions or need to make changes?</strong></p>
                    <p>📧 <a href="mailto:Hall@MaysLandingFire.org">Hall@MaysLandingFire.org</a></p>
                    <p>📞 <a href="tel:640-201-8733">640-201-8733</a></p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>This cancellation request was submitted through the website cancellation form.</p>
            </div>
        </div>
    `;
}

// === Cancellation Email Formatting For Coordinator ===
function formatCancellationCoordinatorEmail(firstName, lastName, email, reservations, reason) {
    const reservationsList = reservations.map(res => {
        const date = formatDate(res.reservation_date);
        const startTime = formatTime(res.begin_time);
        const endTime = formatTime(res.end_time);
        return `<tr>
            <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Date:</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${date}</td>
        </tr>
        <tr>
            <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Time:</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${startTime} - ${endTime}</td>
        </tr>
        <tr>
            <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Confirmation Code:</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd; font-family: 'Courier New', monospace; font-weight: bold;">${res.confirmation_code}</td>
        </tr>
        <tr><td colspan="2" style="padding: 10px;"></td></tr>`;
    }).join('');
    
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">🚫 CANCELLATION REQUEST</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Reliance Hall</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <div style="background-color: #FFEBEE; padding: 15px; border-radius: 5px; border: 2px solid #F44336; margin-bottom: 20px;">
                    <h3 style="color: #A63D40; margin-top: 0; font-size: 18px;">⚠️ CANCELLATION REQUEST RECEIVED</h3>
                    <p style="margin: 0; font-weight: bold;">Submitted through website cancellation form</p>
                </div>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Customer Information</h2>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold; width: 30%;">Name:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${firstName} ${lastName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Email:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${email}</td>
                    </tr>
                </table>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Reservation${reservations.length > 1 ? 's' : ''} to Cancel (${reservations.length})</h2>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                    ${reservationsList}
                </table>
                
                ${reason ? `
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Reason for Cancellation</h2>
                <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #F49F0A; margin-bottom: 20px;">
                    ${reason.replace(/\n/g, '<br>')}
                </div>
                ` : ''}
                
                <div style="margin-top: 30px; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">Suggested Actions:</h3>
                    <p style="margin: 0 0 10px 0;">• Contact customer to confirm cancellation</p>
                    <p style="margin: 0 0 10px 0;">• Process any applicable deposit refunds</p>
                    <p style="margin: 0 0 10px 0;">• Update reservation system/calendar</p>
                    <p style="margin: 0; font-weight: bold;">Response Time Goal: Within 24 hours</p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>This cancellation request was submitted automatically from the Hall Rental cancellation form on MaysLandingFire.org</p>
            </div>
        </div>
    `;
}

// === Email Formatting For Join Application to Coordinator ===
function formatJoinApplicationEmail(formData) {
    // Format the experience/certifications
    const certifications = [];
    if (formData.firefighter1) certifications.push('Firefighter 1');
    if (formData.firefighter2) certifications.push('Firefighter 2');
    if (formData.emtBasic) certifications.push('EMT Basic');
    if (formData.emtParamedic) certifications.push('EMT Paramedic');
    if (formData.scuba) certifications.push('Scuba Diver');
    if (formData.none) certifications.push('None/Other');
    
    const certificationsDisplay = certifications.length > 0 ? certifications.join(', ') : 'None selected';
    
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">New Volunteer Application</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Recruitment</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <div style="background-color: #FFF9E6; padding: 15px; border-radius: 5px; border: 2px solid #F49F0A; margin-bottom: 20px;">
                    <h3 style="color: #A63D40; margin-top: 0; font-size: 18px;">NEW RECRUITMENT LEAD</h3>
                    <p style="margin: 0; font-weight: bold;">Application submitted through website join form</p>
                </div>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px;">Contact Information</h2>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold; width: 30%;">Name:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.firstName} ${formData.lastName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Email:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.email}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Phone:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.phone}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Address:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.address}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd; font-weight: bold;">Age:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${formData.age} years old</td>
                    </tr>
                </table>
                
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px; margin-top: 30px;">Experience & Certifications</h2>
                <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #F49F0A;">
                    <p style="margin: 0; font-size: 16px;"><strong>${certificationsDisplay}</strong></p>
                </div>
                
                ${formData.comments ? `
                <h2 style="color: #A63D40; border-bottom: 2px solid #F49F0A; padding-bottom: 10px; margin-top: 30px;">Additional Comments</h2>
                <div style="background-color: white; padding: 15px; border-radius: 5px; border-left: 4px solid #F49F0A;">
                    ${formData.comments.replace(/\n/g, '<br>')}
                </div>
                ` : ''}
                
                <div style="margin-top: 30px; padding: 15px; background-color: #E8F5E8; border: 1px solid #4CAF50; border-radius: 5px;">
                    <h3 style="color: #2E7D32; margin-top: 0;">Recruitment Process Next Steps:</h3>
                    <p style="margin: 0 0 8px 0;">✅ Contact applicant within 48 hours</p>
                    <p style="margin: 0 0 8px 0;">✅ Schedule informal meeting/station visit</p>
                    <p style="margin: 0 0 8px 0;">✅ Explain requirements and expectations</p>
                    <p style="margin: 0 0 8px 0;">✅ If interested, begin application process</p>
                    <p style="margin: 0; font-weight: bold; color: #2E7D32;">Goal: Tuesday night visit or phone call</p>
                </div>
                
                <div style="margin-top: 20px; padding: 15px; background-color: #FFF3E0; border: 1px solid #FF9800; border-radius: 5px;">
                    <h4 style="color: #F57C00; margin-top: 0;">Remember to mention:</h4>
                    <p style="margin: 0 0 5px 0;">• Requirements for joining</p>
                    <p style="margin: 0 0 5px 0;">• Equipment and gear provided</p>
                    <p style="margin: 0 0 5px 0;">• Tuesday night meetings at 7pm</p>
                    <p style="margin: 0;">• Department sponsorship for Firefighter 1 training</p>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>This application was submitted through the volunteer recruitment form on MaysLandingFire.org</p>
            </div>
        </div>
    `;
}

// === Email Formatting For Join Application Confirmation to Applicant ===
function formatJoinConfirmationEmail(formData) {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">Thank You for Your Interest!</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Company - Volunteer Recruitment</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <p>Dear ${formData.firstName},</p>
                
                <p>Thank you for your interest in becoming a volunteer firefighter with the Mays Landing Fire Company! We have received your application and are excited about the possibility of having you join our company.</p>
                
                <div style="margin: 20px 0; padding: 15px; background-color: #E8F5E8; border: 1px solid #4CAF50; border-radius: 5px;">
                    <h3 style="color: #2E7D32; margin-top: 0;">What Happens Next?</h3>
                    <p style="margin: 0 0 10px 0;">• A member will reach out to contact you within 48 hours</p>
                    <p style="margin: 0 0 10px 0;">• We'll schedule an informal meeting to discuss the role and answer your questions</p>
                    <p style="margin: 0;">• You're welcome to visit us any Tuesday night at 7pm to meet the company!</p>
                </div>
                
                <div style="margin: 20px 0; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">Remember:</h3>
                    <p style="margin: 0 0 8px 0;">✅ All training is provided <strong>free of charge</strong></p>
                    <p style="margin: 0 0 8px 0;">✅ Turnout gear and equipment provided</p>
                    <p style="margin: 0 0 8px 0;">✅ Department sponsors Firefighter 1 certification</p>
                    <p style="margin: 0;">✅ Tuesday night meetings at 7pm</p>
                </div>
                
                <div style="margin-top: 20px; text-align: center;">
                    <p><strong>Questions before we contact you?</strong></p>
                    <p>📧 <a href="mailto:Contact@MaysLandingFire.org">Contact@MaysLandingFire.org</a></p>
                    <p>📞 <a href="tel:6096251628">(609) 625-1628</a></p>
                    
                    <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #ddd;">
                        <p style="margin: 0; font-size: 14px; color: #666;"><strong>Station Address:</strong></p>
                        <p style="margin: 5px 0;">Reliance Hose Co. #1</p>
                        <p style="margin: 0;">6081 Reliance Avenue, Mays Landing, NJ 08330</p>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>Mays Landing Fire Company - Proudly serving our community since 1894</p>
            </div>
        </div>
    `;
}

// === Email Formatting For Donation Receipt ===
function formatDonationReceiptEmail(fullLegalName, amountTotal, systemDate) {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
            <div style="background-color: #A63D40; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="margin: 0; font-family: 'Bebas Neue', Arial, sans-serif;">Thank You for Your Donation</h1>
                <p style="margin: 10px 0 0 0;">Mays Landing Fire Department</p>
            </div>
            
            <div style="padding: 20px; background-color: #f9f9f9;">
                <p>Dear ${fullLegalName || 'Valued Supporter'},</p>
                
                <p>Thank you for your generous contribution of <strong>$${amountTotal}</strong> on <strong>${systemDate}</strong> to Mays Landing Fire Department.</p>
                
                <p>We gratefully acknowledge your support of our mission to protect and serve the community.</p>
                
                <div style="margin: 20px 0; padding: 15px; background-color: #FFF9E6; border: 1px solid #F49F0A; border-radius: 5px;">
                    <h3 style="color: #A63D40; margin-top: 0;">Tax Deduction Information</h3>
                    <p style="margin: 0 0 10px 0;">No goods or services were provided in exchange for this donation. This means your entire contribution is tax-deductible to the extent allowed by law.</p>
                    <p style="margin: 0 0 10px 0;">Mays Landing Fire Department is a governmental entity and donations are deductible under Section 170 of the Internal Revenue Code.</p>
                    <p style="margin: 0; font-weight: bold;">Please retain this letter for your records.</p>
                </div>
                
                <div style="margin-top: 30px;">
                    <p>With gratitude,</p>
                    <div style="margin-top: 15px;">
                        <p style="margin: 0; font-weight: bold;">Fire Chief Lou DiMartine</p>
                        <p style="margin: 0;">Mays Landing Fire Department</p>
                        <p style="margin: 0;">6081 Reliance Ave, Mays Landing, NJ 08330</p>
                        <p style="margin: 0;">(609) 625-1628</p>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                <p>This donation receipt was automatically generated from your online contribution.</p>
            </div>
        </div>
    `;
}

module.exports = {
    generateConfirmationCode,
    formatEmailContent,
    formatConfirmationEmail,
    formatCancellationCustomerEmail,
    formatCancellationCoordinatorEmail,
    formatJoinApplicationEmail,
    formatJoinConfirmationEmail,
    formatDonationReceiptEmail,
    formatDate,
    formatTime,
    calculateDuration,
    timeToMinutes
};
