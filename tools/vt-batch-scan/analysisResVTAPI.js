function calculatePercent(temp) {
    //todo Lấy thông tin của trang web
    const URLcheck = temp.last_final_url;
    const URLcategories = temp.categories;
    const URLtitle = temp.title;

    var listCategories = [];
    for (var i in URLcategories) {
        listCategories.push(URLcategories[i]);
    }

    const info = { url: URLcheck, categories: listCategories, title: URLtitle };

    temp = temp.last_analysis_results;
    //Lấy tất cả engineName name lưu vào 1 mảng
    var engineName = [];
    for (var k in temp) engineName.push(k);

    //Tạo 1 cái map chứa tất cả cái type quét ra đc
    //{ 'clean' => 1, 'unrated' => 1, 'spam' => 1 }
    //! Sai rồi, cái là bắt đầu từ 0 mới đúng
    const type = new Map();
    for (var k in engineName) {
        type.set(temp[engineName[k]].result, 0);
    }

    //chuyển đổi map thành 1 cái array, với mỗi phần tử là 1 Object có key và value đc map theo cú pháp đã đặt trước
    let array = Array.from(type, ([name, value]) => ({
        name,
        value,
    }));

    //Get result for each engineName
    const value = new Map();
    for (var index in engineName) {
        //Get number of type
        for (let count = 0; count < array.length; count++) {
            //kiểm tra lại object nếu có phần tử nào trùng thì cộng thêm 1
            if (temp[engineName[index]].result == array[count].name) {
                value.set(array[count].name, array[count].value++);
            }
        }
    }
    //todo lấy tên engineName của những thằng có lỗ hổng
    var resultEngineName = {};
    //! Code check OBJ rỗng
    // console.log(
    //     Object.keys(resultEngineName).length === 0 &&
    //         resultEngineName.constructor === Object
    // );
    for (var engine of engineName) {
        const result = temp[engine].result;
        if (result != "clean" && result != "unrated") {
            resultEngineName[engine] = result;
        }
    }

    //! code gốc thuật toán bị sai, sửa lại
    var ketqua = {};
    for (let count = 0; count < array.length; count++) {
        const name = array[count].name;
        const value = ((array[count].value / engineName.length) * 100).toFixed(
            2
        );
        ketqua[name] = value;
    }
    var FinalResult = {};
    FinalResult.result = ketqua;
    FinalResult.detail = resultEngineName;
    FinalResult.info = info;
    return FinalResult;
}

module.exports = calculatePercent;
