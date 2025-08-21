const calculateFine = (dueDate) => {
    const today = new Date();
    const finePerHour = 0.1;
    if(today > dueDate){
       const duetime = Math.ceil((today - dueDate)/(1000*60*60));
       const fine = duetime*finePerHour;
       return fine;
    }
    else{
        return 0;
    }
}

module.exports = calculateFine;