function Movie(title, genre) {
  var self = this;

  self.title = ko.observable(title);
  self.genre = genre;
  self.isEditing = ko.observable(false);

  self.startEditing = function () {
    console.log("Iniciando edición para:", title);
    self.isEditing(true);
  };

  self.finishEditing = function () {
    console.log("Finalizando edición para:", self.title());
    self.isEditing(false);
  };

  self.handleKeyPress = function (data, event) {
    if (event.keyCode === 13) {
      self.finishEditing();
    }
  };

  self.getGenreName = function (genre) {
    var genreNames = {
      action: "Acción",
      comedy: "Comedia",
      drama: "Drama",
      "sci-fi": "Ciencia Ficción",
      fantasy: "Fantasía",
      horror: "Terror",
    };
    return genreNames[genre] || genre;
  };
}